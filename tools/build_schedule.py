"""Build data/schedule.json from Buffer (sent/sending/scheduled/error, 7 days back → 28 days ahead).
The Buffer key is injected by the proxy for api.buffer.com; nothing secret is written.
YouTube jobs of our own uploader are written in too (RPC salfa_schedule), so the page is complete even when the live
read does not reach a phone; the page then refreshes them live. schedule.html gets a new ?v= each build, so no phone
keeps an old copy.
Usage: python3 tools/build_schedule.py"""
import hashlib, json, os, re, subprocess, datetime as dt
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORG = "6afad9ee0661b733a573be03"
CH = {"6afada11ece6dfde5fe259c9": "tiktok", "6afadea4ece6dfde5fe27ceb": "youtube"}
Q = """query($o:OrganizationId!,$a:String,$s:DateTime,$e:DateTime){ posts(input:{organizationId:$o,
  filter:{status:[scheduled,sending,sent,error],dueAt:{start:$s,end:$e}}}, first:100, after:$a){
  edges{ node{ id status dueAt sentAt channelId channelService text externalLink
    assets{ ... on VideoAsset { source thumbnail } }
    metadata{ ... on YoutubePostMetadata { title type } } } }
  pageInfo{ hasNextPage endCursor } } }"""
def gql(v):
    r = subprocess.run(["curl", "-sS", "-m", "60", "https://api.buffer.com", "-H", "Content-Type: application/json", "-H", "Authorization: Bearer x",
                        "--data-binary", "@-"], input=json.dumps({"query": Q, "variables": v}).encode(), capture_output=True)
    j = json.loads(r.stdout)
    if "errors" in j: raise SystemExit("buffer: " + j["errors"][0].get("message", "error"))
    return j["data"]["posts"]
def kind(n):
    src = ((n.get("assets") or [{}])[0] or {}).get("source") or ""
    meta = n.get("metadata") or {}
    if "/media/hayati/" in src or "حياتي" in (meta.get("title") or "")[:12]: return "hayati"
    if "/media/podcast/" in src: return "podcast"
    if "/media/episodes/" in src or meta.get("type") == "regularVideo": return "episode"
    return "short"
def title(n):
    t = ((n.get("metadata") or {}).get("title") or "").replace(" #Shorts", "").strip()
    if not t: t = (n.get("text") or "").split("\n")[0]
    t = " ".join(w for w in t.split() if not w.startswith("#"))
    return t[:110]
now = dt.datetime.now(dt.timezone.utc)
v = {"o": ORG, "s": (now - dt.timedelta(days=7)).isoformat().replace("+00:00", "Z"), "e": (now + dt.timedelta(days=28)).isoformat().replace("+00:00", "Z")}
items, after = [], None
while True:
    p = gql(dict(v, a=after))
    for e in p["edges"]:
        n = e["node"]
        if n["channelId"] not in CH: continue
        a = ((n.get("assets") or [{}])[0] or {})
        items.append({"id": n["id"], "platform": CH[n["channelId"]], "kind": kind(n), "title": title(n), "status": n["status"],
                      "at": n.get("sentAt") or n["dueAt"], "link": n.get("externalLink") or None, "thumb": a.get("thumbnail") or None})
    if not p["pageInfo"]["hasNextPage"]: break
    after = p["pageInfo"]["endCursor"]
if not items and os.path.exists("data/schedule.json"): raise SystemExit("buffer returned nothing; keeping old schedule")
K2 = "sb_publishable_-ZhbJ86HAd40XTHqx1iWcg_088ibnla"  # public key, same one the page uses
jr = subprocess.run(["curl", "-sS", "-f", "-m", "60", "-X", "POST", "https://frowdhbazytcmwhrlnmv.supabase.co/rest/v1/rpc/salfa_schedule",
                     "-H", "Content-Type: application/json", "-H", "apikey: " + K2, "-d", "{}"], capture_output=True)
if jr.returncode: raise SystemExit("youtube jobs: " + jr.stderr.decode()[:200])
CV = json.load(open("data/seerat.json", encoding="utf-8")).get("covers", {})
seen = {m.group(1) for i in items if (m := re.search(r"(?:shorts/|[?&]v=)([\w-]{11})", i["link"] or ""))}
for j in json.loads(jr.stdout):
    if j["channel"] not in ("shno", "seerat") or j["video_id"] in seen: continue
    vid = j["video_id"]
    items.append({"id": f"yt{j['id']}", "ch": j["channel"], "platform": "youtube", "kind": j["kind"] if j["kind"] in ("episode", "podcast") else "short",
                  "title": j["title"].replace("#Shorts", "").strip(), "status": j["status"], "at": j["at"].replace("+00:00", "Z"),
                  "link": vid and "https://www.youtube.com/" + ("shorts/" if j["kind"] == "short" else "watch?v=") + vid,
                  "thumb": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg" if vid else CV.get(str(j["id"]))})
# Seerat page archive: what was published stays, what is scheduled is replaced each build
sr = json.load(open("data/seerat.json", encoding="utf-8"))
keep = {v["id"]: v for v in sr.get("videos", []) if v["status"] == "sent"}
keep.update({j["id"]: j for j in json.loads(jr.stdout) if j["channel"] == "seerat"})
sr["videos"] = sorted(keep.values(), key=lambda v: v["at"])
json.dump(sr, open("data/seerat.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
items.sort(key=lambda x: x["at"])
json.dump({"updated": now.isoformat(timespec="minutes").replace("+00:00", "Z"), "items": items}, open("data/schedule.json", "w"), ensure_ascii=False, indent=1)
js = open("assets/schedule.js", encoding="utf-8").read().split("\n", 1)[1]  # first line is the data, the rest is code
data = json.dumps({"updated": now.isoformat(timespec="minutes").replace("+00:00", "Z"), "items": items}, ensure_ascii=False).replace("</", "<\\/")
open("assets/schedule.js", "w", encoding="utf-8").write("window.SCHED=" + data + ";\n" + js)
h = open("schedule.html", encoding="utf-8").read()
v = hashlib.md5(open("assets/schedule.js", "rb").read()).hexdigest()[:8]
h2, n = re.subn(r'assets/schedule\.js(\?v=\w+)?"', f'assets/schedule.js?v={v}"', h)
assert n == 1, "schedule.html must load assets/schedule.js once"
open("schedule.html", "w", encoding="utf-8").write(h2)
print("schedule:", len(items), "items")
