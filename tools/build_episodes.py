"""Episode pages for the long «شنو السالفة؟» videos.

  python3 tools/build_episodes.py --fetch   # pull long videos from YouTube Data API into data/episodes.json, then build
  python3 tools/build_episodes.py           # build episodes.html + episode-<id>.html from data/episodes.json

The API key is injected by the network proxy (header x-goog-api-key); nothing secret lives here.
"""
import html, json, os, re, sys, urllib.parse, urllib.request
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
BASE = "https://salfa-studio.vercel.app/"
API = "https://youtube.googleapis.com/youtube/v3/"


def get(path):
    with urllib.request.urlopen(API + path, timeout=30) as r:
        return json.load(r)


def iso_secs(d):
    m = re.match(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", d)
    return sum(int(x or 0) * k for x, k in zip(m.groups(), (3600, 60, 1)))


def fetch():
    ch = get("channels?part=contentDetails&forHandle=shnoalsalfa_bh")["items"][0]
    up = ch["contentDetails"]["relatedPlaylists"]["uploads"]
    ids, tok = [], ""
    while True:
        r = get(f"playlistItems?part=contentDetails&maxResults=50&playlistId={up}" + (f"&pageToken={tok}" if tok else ""))
        ids += [i["contentDetails"]["videoId"] for i in r["items"]]
        tok = r.get("nextPageToken")
        if not tok:
            break
    eps, shorts = [], []
    for k in range(0, len(ids), 50):
        for v in get("videos?part=snippet,contentDetails,statistics,status&id=" + ",".join(ids[k:k + 50]))["items"]:
            secs = iso_secs(v["contentDetails"]["duration"])
            if v["status"]["privacyStatus"] != "public":
                continue
            s = v["snippet"]
            if secs < 180:
                shorts.append({"id": v["id"], "title": re.sub(r"\s#\S+", "", s["title"]).strip(), "published": s["publishedAt"],
                               "duration": v["contentDetails"]["duration"], "description": s["description"],
                               "thumb": next(s["thumbnails"][k]["url"] for k in ("high", "medium", "default") if k in s["thumbnails"])})
                continue
            eps.append({"id": v["id"], "title": s["title"], "published": s["publishedAt"], "duration": v["contentDetails"]["duration"],
                        "secs": secs, "thumb": next(s["thumbnails"][k]["url"] for k in ("maxres", "standard", "high", "medium", "default") if k in s["thumbnails"]),
                        "description": s["description"]})
    eps.sort(key=lambda e: e["published"], reverse=True)
    shorts.sort(key=lambda e: e["published"], reverse=True)
    json.dump(eps, open("data/episodes.json", "w"), ensure_ascii=False, indent=1)
    json.dump(shorts, open("data/shorts.json", "w"), ensure_ascii=False, indent=1)
    print("fetched", len(eps), "long episodes,", len(shorts), "shorts")


CREDIT = ("📚", "📷", "🛰", "🎞", "🗺", "🎙", "🎵", "🪙", "💵", "⚠")


def parse(desc):
    lines = [l.strip() for l in desc.splitlines()]
    summary = lines[0] if lines else ""
    chapters = []
    for l in lines:
        m = re.match(r"^(?:(\d+):)?(\d+):(\d\d)\s+(.+)$", l)
        if m:
            h, mi, se, t = m.groups()
            chapters.append({"t": int(h or 0) * 3600 + int(mi) * 60 + int(se), "label": l.split(" ", 1)[0], "title": t})
    credits = [l for l in lines if l.startswith(CREDIT)]
    tags = re.findall(r"#(\S+)", desc)
    return summary, chapters, credits, tags


def clips(chapters, secs, url):
    """Chapters as schema.org Clip items. The url is our own page at that second (Google asks for the page that holds the
    video, not youtube.com). Offsets go up strictly; a repeated or out-of-range chapter is left out."""
    ch, last = [], -1
    for c in chapters:
        if last < c["t"] < secs:
            ch.append(c); last = c["t"]
    return [{"@type": "Clip", "name": c["title"], "startOffset": c["t"], "endOffset": ch[i + 1]["t"] if i + 1 < len(ch) else secs,
             "url": f"{url}?t={c['t']}"} for i, c in enumerate(ch)]


TOPICS = {"GTA والألعاب": ["gta", "minecraft", "روكستار"], "إيران والخليج": ["إيران", "هرمز", "ايران"], "الموناليزا": ["الموناليزا", "بيكاسو", "اللوفر"],
          "اقتصاد": ["دينار", "ضريبة", "دولار", "ألمنيوم", "الألمنيوم"], "تاريخ البحرين": ["البحرين", "المنامة", "اللؤلؤ", "نفط", "هولمز", "الغواص"]}


TOPIC_PAGES = {
    "GTA والألعاب": ("gta", "GTA والألعاب", "قصة سلسلة GTA وأرقامها: المبيعات، الكلفة، التأجيلات، وعلاقة الخليج بصناعة الألعاب."),
    "إيران والخليج": ("iran-gulf", "إيران والخليج", "السالفة بين إيران وأمريكا والخليج: من 1953 لين مضيق هرمز والمفاوضات."),
    "الموناليزا": ("mona-lisa", "الموناليزا", "سرقة الموناليزا سنة 1911 وكل اللي صار للوحة قبلها وبعدها."),
    "اقتصاد": ("economy", "اقتصاد وفلوس", "ليش الدينار البحريني غالي، وشلون يشتغل الربط بالدولار، وسوالف الاقتصاد الخليجي."),
    "تاريخ البحرين": ("bahrain-history", "تاريخ البحرين", "من الغوص على اللؤلؤ لأول بير نفط بالخليج: قصص البحرين اللي غيّرت المنطقة."),
}


def topic(t):
    t = t.lower()
    return next((k for k, w in TOPICS.items() if any(x in t for x in w)), "أخرى")


def transcript(vid, chapters):
    """Chapter-grouped paragraphs from data/transcripts/<id>.srt, or [] if none."""
    path = f"data/transcripts/{vid}.srt"
    if not os.path.exists(path):
        return []
    return parse_srt(path, chapters)


def adopt_pending(eps):
    """Move a waiting transcript (data/transcripts/pending/) to <videoId>.srt once its episode is public."""
    cfg = "data/transcripts/pending.json"
    if not os.path.exists(cfg):
        return
    pend = json.load(open(cfg))
    for e in eps:
        for key, fn in list(pend.items()):
            src = f"data/transcripts/pending/{fn}"
            if key in e["title"] and os.path.exists(src) and not os.path.exists(f"data/transcripts/{e['id']}.srt"):
                os.replace(src, f"data/transcripts/{e['id']}.srt")
                del pend[key]
                print("transcript adopted:", e["title"])
    json.dump(pend, open(cfg, "w"), ensure_ascii=False)


def parse_srt(path, chapters):
    cues = []
    for block in re.split(r"\n\s*\n", open(path, encoding="utf-8-sig").read().strip()):
        lines = block.strip().splitlines()
        m = next((re.match(r"(\d+):(\d+):(\d+)", l) for l in lines if "-->" in l), None)
        if m:
            t = int(m[1]) * 3600 + int(m[2]) * 60 + int(m[3])
            text = " ".join(l for l in lines if "-->" not in l and not l.strip().isdigit()).strip()
            if text:
                cues.append((t, text))
    marks = chapters or [{"t": 0, "title": ""}]
    out = []
    for i, c in enumerate(marks):
        end = marks[i + 1]["t"] if i + 1 < len(marks) else 10 ** 9
        words = " ".join(x for t, x in cues if c["t"] <= t < end)
        if words:
            out.append({"t": c["t"], "title": c["title"], "text": words})
    return out


def graph(main, crumbs):
    """JSON-LD @graph: the page's main object plus a BreadcrumbList."""
    m = {k: v for k, v in main.items() if k != "@context"}
    bl = {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(crumbs)]}
    return {"@context": "https://schema.org", "@graph": [m, bl]}


def linkify(text):
    """Escape, then turn only URLs that are literally in the text into links (never invent one)."""
    out, last = [], 0
    for m in re.finditer(r"https?://[^\s<>«»\"']+[^\s<>«»\"'.,؛،)]", text):
        out.append(html.escape(text[last:m.start()]))
        u = m.group(0)
        out.append(f'<a href="{html.escape(u, quote=True)}" rel="noopener nofollow" target="_blank">{html.escape(u)}</a>')
        last = m.end()
    out.append(html.escape(text[last:]))
    return "".join(out)


def mmss(s):
    return f"{s // 60}:{s % 60:02d}" if s < 3600 else f"{s // 3600}:{s % 3600 // 60:02d}:{s % 60:02d}"


sys.path.insert(0, "tools")
from shell import page
import covers as C


CSS = '<link rel="stylesheet" href="assets/pg-episode.css">'

AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"]


def ardate(iso):
    y, m, d = iso[:10].split("-")
    return f"{int(d)} {AR_MONTHS[int(m) - 1]} {y}"


def build():
    eps = json.load(open("data/episodes.json"))
    adopt_pending(eps)
    takeaways = json.load(open("data/takeaways.json")) if os.path.exists("data/takeaways.json") else {}
    shorts = json.load(open("data/shorts.json")) if os.path.exists("data/shorts.json") else []
    # public YouTube counts (from the daily stats pull) for VideoObject.interactionStatistic
    _dj = json.load(open("data/dashboard.json")) if os.path.exists("data/dashboard.json") else {}
    STATS = {v["id"]: v for v in _dj.get("videos", [])}
    def stat(vid):
        v = STATS.get(vid)
        if not v:
            return {}
        return {"interactionStatistic": [{"@type": "InteractionCounter", "interactionType": {"@type": t}, "userInteractionCount": int(v[k])}
                                         for t, k in (("WatchAction", "views"), ("LikeAction", "likes"), ("CommentAction", "comments")) if v.get(k) is not None]}
    # two sources per short (DW-124), matched by caption without hashtags (YouTube titles are the caption + #Shorts)
    norm = lambda t: re.sub(r"\s+", " ", re.sub(r"#\S+", "", t)).strip()
    _sj = json.load(open("data/sources.json")) if os.path.exists("data/sources.json") else []
    SRC = {norm(x["caption"]): x for x in _sj if x.get("caption")}
    SRC_YT = {x["yt"]: x for x in _sj if x.get("yt")}
    e_ = html.escape
    for i, e in enumerate(eps):
        summary, chapters, credits, tags = parse(e["description"])
        thumb = e.get("thumb") or f"https://i.ytimg.com/vi/{e['id']}/hqdefault.jpg"
        url = f"{BASE}episode-{e['id']}.html"
        watch = f"https://www.youtube.com/watch?v={e['id']}"
        ld = {"@context": "https://schema.org", "@type": "VideoObject", "name": e["title"], "description": summary,
              "thumbnailUrl": [thumb], "uploadDate": e["published"], "duration": e["duration"], "inLanguage": "ar",
              "embedUrl": f"https://www.youtube.com/embed/{e['id']}", "url": url,
              "publisher": {"@type": "Organization", "name": "شنو السالفة؟", "url": BASE},
              "hasPart": clips(chapters, e["secs"], url)}
        ld.update(stat(e["id"]))
        rel = [x for x in shorts if topic(x["title"]) == topic(e["title"]) != "أخرى"][:6]
        rel_html = ("" if not rel else '<section class="box"><h2>شورتس من نفس الموضوع</h2><div class="sgrid">'
                    + "".join(f'<a class="sh" href="short-{x["id"]}.html">{C.tall(x["id"], x["thumb"])}<span>{e_(x["title"])}</span></a>' for x in rel) + "</div></section>")
        newer, older = (eps[i - 1] if i > 0 else None), (eps[i + 1] if i + 1 < len(eps) else None)
        pn_html = ('<nav class="pn" aria-label="حلقات ثانية">'
                   + (f'<a href="episode-{newer["id"]}.html" rel="next"><small>الحلقة الأحدث</small>{e_(newer["title"])}</a>' if newer else "<span></span>")
                   + (f'<a href="episode-{older["id"]}.html" rel="prev" class="old"><small>الحلقة الأقدم</small>{e_(older["title"])}</a>' if older else "<span></span>")
                   + "</nav>")
        tr = transcript(e["id"], chapters)
        if tr:
            ld["transcript"] = " ".join(x["text"] for x in tr)
        tr_html = ("" if not tr else '<details class="box tr"><summary><h2>النص الكامل للحلقة</h2><span>من ترجمة الحلقة · ' + str(len(tr)) + ' فصل</span></summary>'
                   + "".join(f'<section><h3><a href="{watch}&amp;t={x["t"]}s" target="_blank" rel="noopener">{mmss(x["t"])}</a> {e_(x["title"])}</h3><p>{e_(x["text"])}</p></section>' for x in tr) + "</details>")
        body = f"""{CSS}<div class="wrap"><article class="ep">
<nav class="crumb" aria-label="مسار الصفحة"><a href="episodes.html">الحلقات</a> ‹ {e_(e['title'][:40])}</nav>
<h1>{e_(e['title'])}</h1>
<div class="meta"><span class="pill">{ardate(e['published'])}</span><span class="pill">{mmss(e['secs'])} دقيقة</span>{f'<a class="pill" href="topic-{TOPIC_PAGES[topic(e["title"])][0]}.html">{TOPIC_PAGES[topic(e["title"])][1]}</a>' if topic(e["title"]) in TOPIC_PAGES else '<span class="pill">باللهجة البحرينية</span>'}</div>
<div class="pwrap"><a class="poster" href="{watch}" target="_blank" rel="noopener" data-yt="{e['id']}">{C.wide(e["id"], thumb, alt="غلاف حلقة " + e["title"], w=1280, h=720, sizes="(min-width:900px) 900px, 100vw", lazy=False)}<span>▶ شغّل الحلقة هني</span></a><p class="pnote">التشغيل من يوتيوب ويبدأ لما تضغط بس · <a href="{watch}" target="_blank" rel="noopener">أو افتحها على يوتيوب</a></p></div>
<script src="assets/episode.js" defer></script>
<div class="ecols">
 <div class="uceb36a">
  <section class="box"><h2>شنو السالفة؟</h2><p class="lead">{e_(summary)}</p></section>
  {('<section class="box"><h2>شنو تعلمنا</h2><ol class="tk">' + "".join(f"<li>{e_(t)}</li>" for t in takeaways[e["id"]]) + "</ol></section>") if e["id"] in takeaways else ""}
  <section class="box"><h2>المصادر والحقوق</h2><ul class="cred">{''.join(f'<li>{linkify(c)}</li>' for c in credits) or '<li>المصادر بوصف الفيديو على يوتيوب.</li>'}</ul></section>
  <div class="tags">{''.join(f'<span>#{e_(t)}</span>' for t in tags)}</div>
 </div>
 <section class="box"><h2>الفصول</h2><ol class="chap">{''.join(f'<li><a href="{watch}&amp;t={c["t"]}s" target="_blank" rel="noopener"><b>{c["label"]}</b><span>{e_(c["title"])}</span></a></li>' for c in chapters)}</ol></section>
</div>
<div class="share" role="group" aria-label="شارك الحلقة"><button type="button" class="cp" data-u="{url}">انسخ الرابط</button><a href="https://wa.me/?text={urllib.parse.quote(e['title'] + ' ' + url)}" target="_blank" rel="noopener">واتساب</a><span class="cpm" role="status" aria-live="polite"></span></div>
<p class="subcta"><a class="btn pri" href="https://www.youtube.com/@shnoalsalfa_bh?sub_confirmation=1" target="_blank" rel="noopener">🔔 اشترك بالقناة</a><span>كل يوم رقم جديد، موثّق من مصدرين.</span></p>
{rel_html}
{tr_html}
{pn_html}
</article></div>"""
        title = f"{e['title']} · شنو السالفة؟"
        crumbs = [("الرئيسية", BASE), ("الحلقات", f"{BASE}episodes.html")]
        if topic(e["title"]) in TOPIC_PAGES:
            crumbs.append((TOPIC_PAGES[topic(e["title"])][1], f"{BASE}topic-{TOPIC_PAGES[topic(e['title'])][0]}.html"))
        crumbs.append((e["title"], url))
        page(f"episode-{e['id']}.html", title, summary[:155], body, nav="episodes.html", image=thumb, og_type="video.other", ld=graph(ld, crumbs))
    shorts_html = ""
    if shorts:
        used = [k for k in list(TOPICS) + ["أخرى"] if any(topic(x["title"]) == k for x in shorts)]
        chips = '<button type="button" data-t="" aria-pressed="true">الكل</button>' + "".join(f'<button type="button" data-t="{k}" aria-pressed="false">{k}</button>' for k in used)
        tiles = "".join(f'<a class="sh" data-t="{topic(x["title"])}" href="short-{x["id"]}.html">{C.tall(x["id"], x["thumb"])}<span>{e_(x["title"])}</span></a>' for x in shorts)
        shorts_html = (f'<div class="u937691" id="shorts"><h2 class="u953bc9">الشورتس <small class="u51491e">{len(shorts)}</small></h2>'
                       f'<div class="chips" role="group" aria-label="الموضوع">{chips}</div><div class="sgrid">{tiles}</div></div>'
                       '<script src="assets/episodes.js" defer></script>')
    cards = "".join(f'<a class="card3" href="episode-{e["id"]}.html">{C.wide(e["id"])}<span class="dur">{mmss(e["secs"])}</span><div><b>{e_(e["title"])}</b><small>{ardate(e["published"])}</small></div></a>' for e in eps)
    ld = {"@context": "https://schema.org", "@type": "ItemList", "name": "حلقات شنو السالفة؟",
          "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": f"{BASE}episode-{e['id']}.html"} for i, e in enumerate(eps)]}
    body = f"""{CSS}<div class="wrap"><section class="ep"><div><h1>الحلقات</h1><p class="uc98abd">كل حلقات «شنو السالفة؟» الطويلة: الملخص والفصول ومصادر كل حلقة.</p><p class="u1d3c1e"><a href="ideas.html">💡 اقترح موضوع الحلقة الجاية وصوّت ←</a></p><p class="ubaa215">تابع بـ RSS: <a href="feed.xml">الحلقات</a> · <a href="feed-shorts.xml">الشورتس</a></p></div><div class="grid">{cards}</div>{shorts_html}</section></div>"""
    page("episodes.html", "الحلقات · شنو السالفة؟", "كل حلقات «شنو السالفة؟» باللهجة البحرينية: الحلقات الطويلة بملخصها وفصولها ومصادرها، والشورتس حسب الموضوع.", body, nav="episodes.html", ld=ld)
    # topic hubs
    topic_links = []
    for key, (slug, name, intro) in TOPIC_PAGES.items():
        te = [x for x in eps if topic(x["title"]) == key]
        ts = [x for x in shorts if topic(x["title"]) == key]
        if not te and not ts:
            continue
        topic_links.append(f'<a href="topic-{slug}.html">{name} <small>{len(te) + len(ts)}</small></a>')
        tcards = "".join(f'<a class="card3" href="episode-{x["id"]}.html">{C.wide(x["id"])}<div><b>{e_(x["title"])}</b><small>{ardate(x["published"])} · {mmss(x["secs"])} دقيقة</small></div></a>' for x in te)
        ttiles = "".join(f'<a class="sh" href="short-{x["id"]}.html">{C.tall(x["id"], x["thumb"])}<span>{e_(x["title"])}</span></a>' for x in ts)
        tbody = (f'{CSS}<div class="wrap"><section class="ep"><nav class="crumb" aria-label="مسار الصفحة"><a href="episodes.html">الحلقات</a> ‹ {name}</nav>'
                 f'<div><h1>{name}</h1><p class="lead u579304">{intro}</p></div>'
                 + (f'<h2 class="u46f5b5">الحلقات</h2><div class="grid">{tcards}</div>' if te else "")
                 + (f'<h2 class="u29826e">الشورتس</h2><div class="sgrid">{ttiles}</div>' if ts else "")
                 + '</section></div>')
        tld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": f"{name} · شنو السالفة؟", "description": intro,
               "hasPart": [{"@type": "VideoObject", "name": x["title"], "url": f"{BASE}episode-{x['id']}.html"} for x in te]}
        page(f"topic-{slug}.html", f"{name} · شنو السالفة؟", intro, tbody, nav="episodes.html",
             ld=graph(tld, [("الرئيسية", BASE), ("الحلقات", f"{BASE}episodes.html"), (name, f"{BASE}topic-{slug}.html")]))
    if topic_links:
        hub = '<nav class="topics" aria-label="المواضيع"><a href="episodes.html" aria-current="page">الكل</a>' + "".join(topic_links) + "</nav>"
        txt = open("episodes.html").read().replace('<div class="grid">', hub + '<div class="grid">', 1)
        open("episodes.html", "w").write(txt)
    # per-short pages
    for x in shorts:
        k = topic(x["title"])
        parent = next((y for y in eps if topic(y["title"]) == k), None) if k != "أخرى" else None
        yurl = f"https://www.youtube.com/shorts/{x['id']}"
        desc = (x.get("description") or "").split("\n")[0].strip() or x["title"]
        desc = re.sub(r"\s*#\S+", "", desc).strip() or x["title"]
        sld = {"@context": "https://schema.org", "@type": "VideoObject", "name": x["title"], "description": desc,
               "thumbnailUrl": [x["thumb"]], "uploadDate": x["published"], "inLanguage": "ar", "url": f"{BASE}short-{x['id']}.html",
               "embedUrl": f"https://www.youtube.com/embed/{x['id']}", "publisher": {"@type": "Organization", "name": "شنو السالفة؟", "url": BASE}}
        if x.get("duration"):
            sld["duration"] = x["duration"]
        sld.update(stat(x["id"]))
        src = SRC_YT.get(x["id"]) or SRC.get(norm(x["title"]))
        if src:
            sld["citation"] = src["sources"]
        host = lambda u: re.sub(r"^www\.", "", re.sub(r"^https?://([^/]+).*$", r"\1", u))
        cfix = [c for c in (json.load(open("data/corrections.json")) if os.path.exists("data/corrections.json") else []) if c.get("yt") == x["id"]]
        corshort = "".join(f'<section class="box"><h2>{e_(c["kind"])} · {e_(c["date"])}</h2><p class="lead">{e_(c["fix"])}</p>'
                           f'<p class="hint u84f4c5"><a href="sources.html#corrections">سجل التصحيحات ←</a></p></section>' for c in cfix)
        srcbox = (f'<section class="box"><h2>المصادر</h2><p class="lead">{e_(src["claim"])}</p><ol class="uc1f73b">'
                  + "".join(f'<li><a href="{e_(u)}" target="_blank" rel="noopener nofollow">{e_(host(u))}</a></li>' for u in src["sources"])
                  + '</ol><p class="hint u84f4c5"><a href="sources.html">كل المصادر ←</a></p></section>') if src else ""
        moresh = (('<section class="box more-sh"><h2>شورتس ثانية</h2><div class="sgrid">' + "".join(f'<a class="sh" href="short-{y["id"]}.html">{C.tall(y["id"], y["thumb"])}<span>{e_(y["title"])}</span></a>' for y in ([z for z in shorts if z["id"] != x["id"] and topic(z["title"]) == k] + [z for z in shorts if z["id"] != x["id"] and topic(z["title"]) != k])[:3]) + '</div></section>') if len(shorts) > 1 else "")
        sb = (f'{CSS}<div class="wrap"><article class="ep ub12974">'
              f'<nav class="crumb" aria-label="مسار الصفحة"><a href="episodes.html#shorts">الشورتس</a> ‹ <span>{e_(x["title"])}</span></nav>'
              f'<h1>{e_(x["title"])}</h1>'
              f'<div class="meta"><span>{ardate(x["published"])}</span>'
              + (f'<a href="topic-{TOPIC_PAGES[k][0]}.html">{TOPIC_PAGES[k][1]}</a>' if k in TOPIC_PAGES else "") + '</div>'
              f'<div class="scol udfd7f8">'
              f'<div class="pwrap"><a class="sh" href="{yurl}" target="_blank" rel="noopener" data-yt="{x["id"]}">{C.tall(x["id"], x["thumb"], alt="غلاف شورت " + x["title"], lazy=False)}<span>▶ شغّل هني</span></a><p class="pnote">التشغيل من يوتيوب ويبدأ لما تضغط · <a href="{yurl}" target="_blank" rel="noopener">أو على يوتيوب</a></p></div>'
              '<script src="assets/short.js" defer></script>'
              f'<div class="u7e970f"><section class="box"><h2>عن الشورت</h2><p class="lead">{e_(desc)}</p></section>'
              + srcbox + corshort
              + (f'<p class="fullep"><small>الحلقة الكاملة</small><a href="episode-{parent["id"]}.html">{e_(parent["title"])} ←</a></p>' if parent else "")
              + moresh
              + '<p class="subcta"><a class="btn pri" href="https://www.youtube.com/@shnoalsalfa_bh?sub_confirmation=1" target="_blank" rel="noopener">🔔 اشترك بالقناة</a><span>كل يوم رقم جديد، موثّق من مصدرين.</span></p></div></div>'
              + '</article></div><link rel="stylesheet" href="assets/pg-short-narrow.css">')
        sc = [("الرئيسية", BASE), ("الشورتس", f"{BASE}episodes.html#shorts")] + ([(TOPIC_PAGES[k][1], f"{BASE}topic-{TOPIC_PAGES[k][0]}.html")] if k in TOPIC_PAGES else []) + [(x["title"], f"{BASE}short-{x['id']}.html")]
        page(f"short-{x['id']}.html", f"{x['title']} · شنو السالفة؟", desc[:155], sb, nav="episodes.html#shorts", image=x["thumb"], og_type="video.other", ld=graph(sld, sc))
    # home page: latest episodes and shorts between <!--LATEST--> markers
    home = open("index.html").read()
    if "<!--LATEST-->" in home:
        from home import home_strip
        # the channel in numbers (all from the daily pulls: YouTube Data API + Buffer TikTok metrics + sources table)
        _ch, _tt = _dj.get("channel", {}), _dj.get("tiktok", {})
        _nsrc = sum(1 for x in shorts if SRC_YT.get(x["id"]) or SRC.get(norm(x["title"])))
        _k = [(f'{_ch["views"]:,}', "مشاهدة يوتيوب")] if _ch.get("views") else []
        _k += [(f'{_tt["views"]:,}', "مشاهدة تيك توك")] if _tt.get("views") else []
        _k += [(str(_nsrc), "رقم موثّق بمصدرين")] if _nsrc else []
        kstrip = ('<div class="hk">' + "".join(f'<div><b>{v}</b><span>{l}</span></div>' for v, l in _k)
                  + '<a href="sources.html">شوف المصادر ←</a></div>') if _k else ""
        strip = home_strip(eps, shorts, kstrip, ardate, mmss, lambda e: len(parse(e["description"])[1]))
        home = re.sub(r"<!--LATEST-->.*?<!--/LATEST-->", lambda m: "<!--LATEST-->" + strip + "<!--/LATEST-->", home, flags=re.S)
        open("index.html", "w").write(home)
    # search index + page
    idx = []
    for x in eps:
        sm, ch, _, _ = parse(x["description"])
        tr = transcript(x["id"], ch)
        idx.append({"u": f"episode-{x['id']}.html", "k": "حلقة", "t": x["title"], "s": sm,
                    "c": " · ".join(c["title"] for c in ch), "ch": [[c["startOffset"], c["name"]] for c in clips(ch, x["secs"], "")], "x": " ".join(y["text"] for y in tr)})
    for k, (slug, name, intro) in TOPIC_PAGES.items():
        if any(topic(x["title"]) == k for x in eps + shorts):
            idx.append({"u": f"topic-{slug}.html", "k": "موضوع", "t": name, "s": intro, "c": "", "x": ""})
    for x in shorts:
        idx.append({"u": f"short-{x['id']}.html", "k": "شورت", "t": x["title"], "s": "", "c": "", "x": ""})
    json.dump(idx, open("data/search.json", "w"), ensure_ascii=False)
    sbody = CSS + open("search.src.html").read()
    page("search.html", "بحث · شنو السالفة؟", "ابحث في حلقات «شنو السالفة؟»: العناوين والفصول والنص الكامل.", sbody, nav="search.html")
    # one page with every published number and its two sources (DW-126)
    rows = []
    for x in shorts:
        sx = SRC_YT.get(x["id"]) or SRC.get(norm(x["title"]))
        if not sx:
            continue
        hs = lambda u: re.sub(r"^www\.", "", re.sub(r"^https?://([^/]+).*$", r"\1", u))
        rows.append(f'<li class="srow" id="n-{x["id"]}"><a class="st" href="short-{x["id"]}.html">{e_(x["title"])}</a><span class="sc">{e_(sx["claim"])}</span>'
                    f'<span class="sl">' + " · ".join(f'<a href="{e_(u)}" target="_blank" rel="noopener nofollow">{e_(hs(u))}</a>' for u in sx["sources"]) + f'</span><small>{ardate(x["published"])}</small><button type="button" class="ssave" aria-pressed="false" aria-label="احفظ هالرقم">☆ احفظ</button><button type="button" class="sshare" data-u="sources.html#n-{x["id"]}" aria-label="شارك هالرقم بمصدره">شارك ↗</button></li>')
    cors = json.load(open("data/corrections.json")) if os.path.exists("data/corrections.json") else []
    corbox = ('<h2 class="ud978b2" id="corrections">التصحيحات والتوضيحات</h2>'
              '<p class="lead ubf5eac">لو طلع إن معلومة نشرناها ناقصة أو غلط، نكتبها هني بتاريخها وبصفحة الشورت.</p>'
              + ('<ol class="srcs">' + "".join(
                  f'<li class="srow"><span class="st">{e_(c["kind"])} · {e_(c["date"])}</span><span class="sc">انقال: «{e_(c["said"])}»</span><span class="sc">{e_(c["fix"])}</span>'
                  + (f'<span class="sl"><a href="short-{e_(c["yt"])}.html">صفحة الشورت</a></span>' if c["yt"] and os.path.exists(f'short-{c["yt"]}.html') else "") + '</li>'
                  for c in cors) + '</ol>' if cors else '<p class="lead">ما فيه تصحيحات للحين.</p>'))
    srcbody = (f'{CSS}<link rel="stylesheet" href="assets/pg-sources.css"><script src="assets/sources.js" defer></script>'
               f'<div class="wrap"><section class="ep u09a5de"><nav class="crumb" aria-label="مسار الصفحة"><a href="episodes.html">الحلقات</a> ‹ المصادر</nav>'
               f'<div><h1>المصادر</h1><p class="lead u579304">كل رقم بالقناة من مصدرين مستقلين. هني {len(rows)} رقم نزل بشورت، مع مصادره. لو لقيت رقم غلط أو مصدر ما يفتح، '
               f'<a href="contact.html">قول لنا</a> ونصلحه ونكتب التصحيح.</p></div><ol class="srcs">{"".join(rows)}</ol>'
               f'<p class="lead ubf5eac">الحلقات الطويلة مصادرها مكتوبة بصفحة كل حلقة تحت «المصادر والحقوق».</p>'
               + corbox + '</section></div>')
    page("sources.html", "المصادر · شنو السالفة؟", f"كل رقم نزل بقناة «شنو السالفة؟» مع مصدرينه: {len(rows)} رقم موثّق.", srcbody, nav="episodes.html",
         ld=graph({"@context": "https://schema.org", "@type": "CollectionPage", "name": "المصادر · شنو السالفة؟", "url": f"{BASE}sources.html"},
                  [("الرئيسية", BASE), ("المصادر", f"{BASE}sources.html")]))
    # RSS feed
    from email.utils import format_datetime
    import datetime as dt
    items = "".join(
        f"<item><title>{e_(x['title'])}</title><link>{BASE}episode-{x['id']}.html</link><guid isPermaLink=\"true\">{BASE}episode-{x['id']}.html</guid>"
        f"<pubDate>{format_datetime(dt.datetime.fromisoformat(x['published'].replace('Z', '+00:00')))}</pubDate>"
        f"<description>{e_(parse(x['description'])[0])}</description></item>" for x in eps)
    open("feed.xml", "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>'
        f'<title>حلقات شنو السالفة؟</title><link>{BASE}episodes.html</link><description>حلقات «شنو السالفة؟» الطويلة باللهجة البحرينية</description><language>ar</language>'
        f'<atom:link href="{BASE}feed.xml" rel="self" type="application/rss+xml"/>{items}</channel></rss>\n')
    sitems = "".join(
        f"<item><title>{e_(x['title'])}</title><link>{BASE}short-{x['id']}.html</link><guid isPermaLink=\"true\">{BASE}short-{x['id']}.html</guid>"
        f"<pubDate>{format_datetime(dt.datetime.fromisoformat(x['published'].replace('Z', '+00:00')))}</pubDate></item>" for x in shorts)
    open("feed-shorts.xml", "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>'
        f'<title>شورتس شنو السالفة؟</title><link>{BASE}episodes.html</link><description>شورتس «شنو السالفة؟» باللهجة البحرينية</description><language>ar</language>'
        f'<atom:link href="{BASE}feed-shorts.xml" rel="self" type="application/rss+xml"/>{sitems}</channel></rss>\n')
    # llms.txt: plain-text map of the site for AI search tools
    L = ["# شنو السالفة؟ · Salfa Studio", "",
         "> قناة بحرينية تشرح القصص الكبيرة باللهجة البحرينية، بمصدرين لكل رقم. هذا الموقع فيه ملخص كل حلقة وفصولها ومصادرها.",
         "> A Bahraini Arabic explainer channel (YouTube/TikTok @shnoalsalfa_bh). Each episode page has a summary, chapters, sources and, where available, the full transcript.", "",
         "## الحلقات / Episodes"]
    for x in eps:
        L.append(f"- [{x['title']}]({BASE}episode-{x['id']}.html): {parse(x['description'])[0][:200]}")
    L += ["", "## المواضيع / Topics"]
    for k, (slug, name, intro) in TOPIC_PAGES.items():
        if any(topic(x["title"]) == k for x in eps + shorts):
            L.append(f"- [{name}]({BASE}topic-{slug}.html): {intro}")
    L += ["", "## عن الموقع / About", f"- [من نحن]({BASE}about.html): شلون نشتغل وقواعدنا وتصحيح الأخطاء",
          f"- [English]({BASE}en.html): what Salfa Studio is, permissions and data handling", f"- [المصادر]({BASE}sources.html): كل رقم ومصدرينه", f"- [بحث]({BASE}search.html)", f"- [أفكار الحلقات]({BASE}ideas.html): اقتراح مواضيع والتصويت عليها", f"- [تواصل]({BASE}contact.html): تصحيح معلومة أو سؤال", f"- [أعلن معنا]({BASE}advertise.html): الإعلان والرعاية",
          f"- [RSS]({BASE}feed.xml)", ""]
    open("llms.txt", "w").write("\n".join(L))
    # sitemap
    sm = open("sitemap.xml").read()
    sm = re.sub(r"<url><loc>[^<]*(?:episodes|episode-|topic-|short-|sources\\.html|en\\.html)[^<]*</loc>.*?</url>", "", sm)
    add = "".join(f"<url><loc>{BASE}{p}</loc><lastmod>{d}</lastmod></url>" for p, d in
                  [("episodes.html", eps[0]["published"][:10]), ("sources.html", shorts[0]["published"][:10]), ("en.html", "2026-11-23")] + [(f"episode-{e['id']}.html", e["published"][:10]) for e in eps]
                  + [(f"short-{x['id']}.html", x["published"][:10]) for x in shorts]
                  + [(f"topic-{v[0]}.html", eps[0]["published"][:10]) for k, v in TOPIC_PAGES.items() if any(topic(x["title"]) == k for x in eps + shorts)])
    open("sitemap.xml", "w").write(sm.replace("</urlset>", add + "</urlset>"))
    print("built", len(eps), "episode pages")


if __name__ == "__main__":
    if "--fetch" in sys.argv:
        fetch()
    build()
