"""Office data from real activity (DW-156).

Derives every agent's status / task / last from what actually happened in the team repo, instead of hand edits:
  * git commits in SHNO_SRC (default /home/user/claude) over the last 45 days, mapped to agents by path rules
    (honest-r*.md -> honest, critic -> critic, raqm-alyoum/batch*.py -> remaster-lead, shno-academy -> rnd, ...)
    and a few commit-message keywords;
  * files changed in the working tree but not committed yet (work in progress right now);
  * shno-ops/board.md («⛔ واقف (يحتاج المالك)» + «📋 اللوحة») and shno-ops/owner-pending.json -> the «ينتظرك» panel;
  * shno-academy/promotions.json -> ranks (never invented here);
  * data/dashboard.json .channel -> the office channel numbers (one source for the office and the dashboard).
Status: working = activity in the last 3 h · recent = 3–48 h · idle («جاهز») = nothing in 48 h (shows the last real task + date).
Writes data/office.json (stamps `updated` on every run) and the `approvals` + `held` blocks of data/dashboard.json.
Run by tools/build_pages.py. Without the team repo it only restamps the numbers and keeps the rest.
Usage: python3 tools/office_sync.py"""
import datetime as dt
import json
import os
import re
import subprocess
from pathlib import Path

SITE = Path(__file__).resolve().parents[1]
SRC = Path(os.environ.get("SHNO_SRC", "/home/user/claude"))
BH = dt.timezone(dt.timedelta(hours=3))
NOW = dt.datetime.now(BH)
WORK_H, RECENT_H, WINDOW_D = 3, 48, 45
SYSTEMS = {"autopilot": "نظام آلي (روتين النشر)", "chrome": "نظام آلي (متصفح كروم)"}  # desks kept, not counted as staff


def git(*a, timeout=90):
    try:
        return subprocess.run(["git", "-C", str(SRC), *a], capture_output=True, text=True, timeout=timeout).stdout
    except (subprocess.SubprocessError, OSError):
        return ""


# ---------- projects (Arabic titles) ----------
PROJ = {
    "ep-2026-12-f1-owners": "ملاك الفورمولا 1", "ep-2026-12-bahrain-marshals": "مارشالات الفورمولا 1 البحرينيين",
    "ep-2026-12-clubs-brands": "الأندية والشركات", "ep-2026-12-f1-brands": "البراندات والفورمولا 1",
    "bahrain-how/01-oil-1932": "ح1 «النفط 1932»", "bahrain-how/02-alba-1971": "ح2 «ألبا 1971»",
    "how-they-did-it/01-singapore-water": "«شلون سوّوها؟» سنغافورة", "raqm-alyoum": "إعادة بناء الشورتات",
    "ep-2027-01-16-bahrain-50-years": "البحرين 50 سنة", "ep-2027-01-why-bahrain-name": "ليش اسمها البحرين؟",
    "souq-manama-blender": "شورت سوق المنامة (بلندر)", "jobs-bh/01-salaries": "رواتب البحرين", "claude-101": "تعلّم كلود",
    "ep-2026-12-07-bahrain-reclamation": "البحرين اللي طلعت من البحر", "national-day-2026": "العيد الوطني 2026",
    "gta-shorts": "شورتات GTA", "frs": "أشياء بدت بالبحرين أول",
}
_title_cache = {}


def project(path):
    p = path.split("/")
    if p[0] == "shno-episodes" and len(p) > 2:
        for k in (f"{p[1]}/{p[2]}", p[1]):
            if k in PROJ:
                return k, PROJ[k]
        key = p[1] if not re.match(r"\d\d-", p[2]) else f"{p[1]}/{p[2]}"
        if key not in _title_cache:
            t = None
            ej = SRC / "shno-episodes" / key / "episode.json"
            try:
                t = json.loads(ej.read_text()).get("title")
            except (OSError, ValueError):
                pass
            _title_cache[key] = t or key
        return key, _title_cache[key]
    if p[0] == "shno-films" and len(p) > 2:
        return p[1], PROJ.get(p[1], p[1])
    if path.startswith("shno-assets/fix-v2/"):
        return "raqm-alyoum", PROJ["raqm-alyoum"]
    if p[0] == "shno-islamic" and len(p) > 2:
        return "isl/" + p[1], "سيرة آل البيت"
    return None, None


# per-episode team for the generic edit files (the board assigns «فريق الحلقات»; this says who in it)
EDIT_TEAM = {"ep-2026-12-f1-owners": ["longform", "edit-lead", "edit-assembly"],
             "ep-2026-12-clubs-brands": ["edit-lead", "edit-assembly"],
             "ep-2026-12-bahrain-marshals": ["editor"]}

# ---------- path rules: (regex on the repo path, agents, Arabic verb); first match wins ----------
R = [
    (r"(^|/)\.claude/|^videos/|^docs/|hayati|^shno-publisher/site/|__pycache__|\.gitignore$", [], None),
    (r"^shno-episodes/published/", ["publisher"], "سجل مصادر المنشور"),
    (r"(honest|rater)[^/]*\.md$", ["honest"], "تقييم صريح"),
    (r"critic[^/]*\.md$", ["critic"], "نقد المحتوى"),
    (r"firstview[^/]*\.md$", ["firstviewer"], "مشاهدة أولى"),
    (r"/audit/REPORT|audit-script\.md$|audit[^/]*\.md$", ["audit-lead"], "تقرير التدقيق"),
    (r"/audit/facts", ["audit-facts"], "تدقيق الحقائق"), (r"/audit/screen|ocr", ["audit-screen"], "تدقيق الشاشة (OCR)"),
    (r"/audit/audio", ["audit-audio"], "تدقيق الصوت"), (r"/audit/rights|logo|cleanlogos", ["audit-rights"], "فحص الشعارات والحقوق"),
    (r"proof", ["proofreader"], "تدقيق لغوي"), (r"red-team|/research/verify", ["research-verify"], "تدقيق مضاد"),
    (r"/research/numbers", ["research-numbers"], "أرقام وإحصاءات"), (r"/research/primary", ["research-primary"], "مصادر رسمية"),
    (r"/research/press", ["research-press"], "أرشيف الصحافة"), (r"/research/academic", ["research-academic"], "بحث أكاديمي"),
    (r"^shno-episodes/raqm-alyoum/(batch|prep_b|build\.py|ids\.txt|doc)", ["remaster-lead"], "دفعة إعادة البناء"),
    (r"^shno-episodes/raqm-alyoum/|^shno-assets/fix-v2/", ["remaster-cutter"], "إعادة بناء شورت"),
    (r"^shno-ops/remaster", ["remaster-lead"], "تقرير دفعة الريماستر"),
    (r"-omni\.mp4$|/plates/", ["clipmaker"], "مقاطع متحركة"),
    (r"^shno-episodes/[^/]+/(\d\d-[^/]+/)?research/", ["research-lead"], "بحث دقيق"),
    (r"^shno-episodes/(bahrain|ep-[^/]*bahrain)[^/]*/.*(sources|research)[^/]*\.md$", ["bh-historian", "researcher"], "بحث ومصادر"),
    (r"(^|/)(sources|research)[^/]*\.md$", ["researcher"], "بحث ومصادر"),
    (r"^shno-episodes/claude-101/", ["tutor"], "تعلّم كلود"),
    (r"^shno-islamic/.*/brief", ["islamic-head"], "موجز"), (r"^shno-islamic/.*/sources", ["islamic-researcher"], "مصادر"),
    (r"^shno-islamic/.*/review", ["islamic-reviewer"], "مراجعة شرعية"), (r"^shno-islamic/calendar", ["islamic-calendar"], "تقويم المناسبات"),
    (r"^shno-islamic/.*/script", ["islamic-writer"], "سكربت"), (r"^shno-islamic/brand|/logo/", ["logo-designer"], "شعار"),
    (r"^shno-islamic/", ["islamic-visuals"], "بصريات"),
    (r"^shno-films/souq-manama-blender/", ["blender", "shorts"], "رندر بلندر"),
    (r"^shno-films/[^/]+/.*(script|series)", ["series-writer"], "سكربت"), (r"^shno-films/", ["animation-producer"], "إنتاج أنميشن"),
    (r"(^|/)(script|script-episode|script-short|script\.ar)\.(md|json)$|/scripts?/", ["writer"], "سكربت"),
    (r"(^|/)checks\.md$", ["factchecker", "standards"], "تدقيق"), (r"(^|/)brief\.md$", ["showrunner"], "موجز الحلقة"),
    (r"^shno-episodes/ep-2026-12-bahrain-marshals/img/3d|/b3d/|\.blend$|blender", ["blender"], "لقطات 3D"),
    (r"en_script|subs-en|\.en\.srt$|^shno-localizer/", ["localizer"], "ترجمة إنقليزية"),
    (r"subs-ar|/subs/|captions", ["edit-captions"], "كابشن وترجمة"),
    (r"^shno-trends/.*package", ["packager"], "تغليف شورت اليوم"),
    (r"(^|/)(package|pack)(\.md$|/)|-package\.md$", ["packager", "pack-lead"], "تغليف"),
    (r"titles", ["pack-titles"], "عناوين"), (r"hook", ["pack-hooks"], "هوكات"),
    (r"cover", ["designer", "pack-covers"], "غلاف"),
    (r"(^|/)(vo|voice-test)/|voice|_words\.json$|\.wav$", ["voice-director"], "تسجيل الصوت"),
    (r"sfx|foley", ["foley"], "مؤثرات صوتية"), (r"music", ["music"], "موسيقى"),
    (r"chapters\.json$", ["seo"], "الفصول والوصف"),
    (r"(^|/)kit(/|\.py$)|kitdoc|upload", ["publisher"], "ملف الرفع"),
    (r"gfx|graphics|/g_[^/]*\.mp4$|density", ["edit-graphics"], "جرافيك"),
    (r"(^|/)img/|credits\.json$|^shno-assets/", ["archivist"], "صور مرخّصة ومصادرها"),
    (r"^shno-episodes/(shorts|gta-shorts)/|/shorts/", ["shorts"], "شورتات"),
    (r"^shno-episodes/", ["@edit"], "مونتاج"),
    (r"^shno-art/characters", ["characters"], "شخصيات"), (r"^shno-art/backgrounds", ["backgrounds"], "خلفيات"),
    (r"^shno-art/.*storyboard", ["storyboard"], "ستوري بورد"), (r"^shno-art/.*art-brief", ["art-director"], "موجز فني"),
    (r"^shno-art/", ["illustrator"], "رسم"), (r"^shno-audio/identity", ["music"], "هوية صوتية"),
    (r"^shno-audio/sfx", ["foley"], "مؤثرات"), (r"^shno-audio/", ["sound"], "صوت"),
    (r"^shno-admin/cr", ["cr-officer"], "السجل التجاري"), (r"^shno-admin/legal", ["legal"], "مراجعة قانونية"),
    (r"^shno-admin/finance/vat", ["vat"], "الضريبة"), (r"^shno-admin/finance/subscriptions", ["budget"], "الاشتراكات"),
    (r"^shno-admin/finance/(revenue|invoice)", ["revenue"], "الإيرادات"), (r"^shno-admin/finance", ["accountant"], "الحسابات"),
    (r"^shno-admin/crm", ["crm"], "العملاء"), (r"^shno-admin/support", ["support"], "الدعم"), (r"^shno-admin/it", ["it"], "التقنية"),
    (r"^shno-security/", ["security"], "تقرير الأمن"), (r"^shno-sponsorships/", ["sponsorships"], "الرعايات"),
    (r"^shno-trends/.*package", ["packager"], "تغليف شورت اليوم"), (r"^shno-trends/", ["trends"], "رادار الترند"),
    (r"^shno-competitors/", ["competitors"], "المنافسين"), (r"^shno-monetization/", ["monetization"], "الأرباح"),
    (r"^shno-subscribers/", ["subscribers"], "المشتركين"), (r"^shno-retention/", ["retention"], "الاحتفاظ"),
    (r"^shno-distribution/", ["distribution"], "التوزيع"), (r"^shno-community/", ["community"], "المجتمع"),
    (r"^shno-analytics/(pulse|audience)", ["audience"], "نبض الجمهور"), (r"^shno-analytics/comments", ["community"], "التعليقات"),
    (r"^shno-analytics/", ["analyst"], "الأرقام اليومية"), (r"^shno-instagram/", ["instagram"], "إنستغرام حياتي"),
    (r"^shno-ops/gaps", ["gaps"], "تقرير المتابعة"), (r"^shno-ops/long-calendar", ["showrunner"], "جدول الحلقات"),
    (r"^shno-ops/", ["ops"], "لوحة العمليات"),
    (r"^shno-academy/", ["rnd"], "الأكاديمية والتطوير"),
    (r"^shno-publisher/(dedup|posted)", ["dedup"], "فحص التكرار"),
    (r"^shno-publisher/(queue|queue-hold|publish|episodes)", ["publisher"], "طابور النشر"),
    (r"^shno-publisher/templates|STYLE\.md$|template", ["template-keeper"], "القوالب"),
    (r"^shno-publisher/(tests|gates|preflight)", ["template-keeper"], "بوابات الفحص"),
    (r"^shno-autopilot/", ["autopilot"], "تشغيل آلي"), (r"^shno-chrome/", ["chrome"], "رسائل كروم"),
    (r"^shno-tools/hyperframes|hyperframes", ["hyperframes"], "إنفوجرافيك"), (r"media/gen/", ["generator"], "توليد"),
    (r"podcast", ["podcast"], "بودكاست"), (r"^shno-products/", ["products"], "منتجات"),
]
R = [(re.compile(rx), ag, vb) for rx, ag, vb in R]
MSG = [(re.compile(r"\bhonest\b", re.I), ["honest"], "تقييم صريح"), (re.compile(r"\bcritic\b", re.I), ["critic"], "نقد المحتوى"),
       (re.compile(r"scorecard|promotions|academy", re.I), ["rnd"], "الأكاديمية والتطوير"),
       (re.compile(r"\bR&D\b|\brnd\b", re.I), ["rnd"], "تجربة تطوير"),
       (re.compile(r"remaster batch", re.I), ["remaster-lead"], "دفعة إعادة البناء"),
       (re.compile(r"trend radar", re.I), ["trends"], "رادار الترند")]


def agents_for(path):
    """-> (agents, verb); agents None = path is not team output (agent definitions, site copy, other products)."""
    for rx, ag, vb in R:
        if rx.search(path):
            if vb is None:
                return None, None
            if ag == ["@edit"]:
                k, _ = project(path)
                ag = EDIT_TEAM.get(k, ["longform"] if k and (k.startswith("ep-") or "/" in k) else ["editor"])
            return ag, vb
    return [], None


def score_of(path):
    try:
        txt = (SRC / path).read_text(errors="ignore")[:6000]
    except OSError:
        return None
    m = re.search(r"(\d{1,2}(?:\.\d)?)\s*/\s*10\b", txt)
    return m.group(1) if m else None


def collect_events():
    """-> list of commits: dict(ts, sha, subj, paths); uncommitted files come as one pseudo-commit per file."""
    cs = []
    out = git("log", f"--since={WINDOW_D} days ago", "--name-only", "--format=@@%h|%ct|%s", timeout=180)
    for line in out.splitlines():
        if line.startswith("@@"):
            sha, t, subj = line[2:].split("|", 2)
            cs.append({"ts": dt.datetime.fromtimestamp(int(t), BH), "sha": sha, "subj": subj, "paths": []})
        elif line.strip() and cs:
            cs[-1]["paths"].append(line.strip().strip('"'))
    for line in git("status", "--porcelain").splitlines():  # uncommitted = in progress right now
        p = line[3:].split(" -> ")[-1].strip().strip('"')
        try:
            m = dt.datetime.fromtimestamp((SRC / p).stat().st_mtime, BH)
        except OSError:
            continue
        cs.append({"ts": m, "sha": "شغل للحين ما انحفظ", "subj": "", "paths": [p]})
    return cs


def derive(commits):
    best = {}

    def put(a, e):
        if a not in best or e["ts"] > best[a]["ts"]:
            best[a] = e
    for c in commits:
        projs = {project(p)[0] for p in c["paths"]} - {None}
        one = next(iter(projs)) if len(projs) == 1 else None
        team = False
        for p in c["paths"]:
            ags, vb = agents_for(p)
            if ags is None:
                continue
            team = True
            m = re.search(r"[-_]r(\d+)\b", p.rsplit("/", 1)[-1])
            rnd = int(m.group(1)) if m else None
            if rnd is None and one and project(p)[0] == one:
                m = re.search(r"\b[Rr](\d{1,3})\b", c["subj"])
                rnd = int(m.group(1)) if m else None
            for a in ags:
                put(a, {"ts": c["ts"], "sha": c["sha"], "subj": c["subj"], "path": p, "verb": vb, "proj": project(p), "rnd": rnd})
        if not team or re.search(r"held for|waiting|pending|in progress", c["subj"], re.I):
            continue
        for rx, ma, mv in MSG:
            if rx.search(c["subj"]):
                m = re.search(r"\b[Rr](\d{1,3})\b", c["subj"])
                pr = project(next(p for p in c["paths"] if project(p)[0] == one)) if one else (None, None)
                for a in ma:
                    put(a, {"ts": c["ts"], "sha": c["sha"], "subj": c["subj"], "path": None, "verb": mv, "proj": pr,
                            "rnd": int(m.group(1)) if m and one else None})
    return best


STATUS_AR = {"published": "نُشر", "draft": "مسودة", "drafts": "مسودات", "ready": "جاهز", "queued": "بالطابور",
             "queue": "الطابور", "scheduled": "مجدول", "done": "خلص", "rejected": "مرفوض", "archive": "الأرشيف",
             "archived": "مؤرشف", "review": "مراجعة", "pending": "معلّق", "failed": "فشل", "live": "منشور"}


def task_text(e):
    title = e["proj"][1]
    title = STATUS_AR.get((title or "").strip().lower(), title)
    path = e["path"] or ""
    t = e["verb"] + (f" · جولة {e['rnd']}" if e["rnd"] and e["verb"] != "صور مرخّصة ومصادرها" else "")
    mb = re.search(r"batch\s*(\d+)", path + " " + e["subj"], re.I)
    if mb and (e["verb"] in ("دفعة إعادة البناء", "تقرير دفعة الريماستر", "مراجعة دفعة إعادة البناء") or not path):
        title = (f"الدفعة {mb.group(1)}" if "دفعة" in e["verb"] else f"إعادة بناء الشورتات · الدفعة {mb.group(1)}")
    if title:
        t += " · " + title
    if e["verb"] in ("تقييم صريح", "نقد المحتوى", "مشاهدة أولى") and path.endswith(".md"):
        s = score_of(path)
        if s:
            t += f" ({s}/10)"
    if path.startswith("shno-academy/") or (not path and e["verb"] == "الأكاديمية والتطوير"):
        f = path.rsplit("/", 1)[-1]
        if f.startswith("scorecard") or "scorecard" in e["subj"]:
            t = "الأكاديمية · بطاقة تقييم كل الموظفين"
        elif f.startswith("dev-plan") or "dev plan" in e["subj"]:
            t = "الأكاديمية · خطة تطوير الفريق وتطبيقها على ملفات الموظفين"
        elif f.lower().startswith("promotions"):
            t = "الأكاديمية · لوحة الترقيات"
        elif "/rnd/" in path:
            t = "تجربة تطوير (R&D) · " + f.replace(".md", "")
    return t


def when_text(ts):
    h = (NOW - ts).total_seconds() / 3600
    n = int(h)
    if h < 1:
        return "قبل أقل من ساعة"
    if h < 24:
        return {1: "قبل ساعة", 2: "قبل ساعتين"}.get(n, f"قبل {n} ساعات" if n <= 10 else f"قبل {n} ساعة")
    return ts.strftime("%d/%m")


# ---------- contracts / names from the agent files ----------
def contract(text):
    m = re.search(r"## العقد\n(.*?)(?:\n## |\Z)", text, re.S)
    if not m:
        return None
    out = {}
    for key, label in (("kpi", "الرقم اللي أملكه"), ("from", "أستلم من"), ("to", "أسلّم"), ("done", "جاهز لما")):
        mm = re.search(rf"\*\*{label}:\*\*\s*(.+)", m.group(1))
        if mm:
            out[key] = re.sub(r"`", "", mm.group(1)).strip()[:220]
    return out or None


def staff_files():
    d = SRC / ".claude" / "agents" / "shno"
    return {f.stem[5:]: f for f in sorted(d.glob("shno-*.md"))} if d.exists() else {}


# new desks for agents that have a file but no desk yet (position chosen so it does not overlap a neighbour)
NEW_DESK = {"audience": {"name": "مدير نبض الجمهور", "en": "Audience", "zone": "community", "x": 7.95, "y": 6.8}}
MOVE = {"competitors": {"zone": "teams-pack", "floor": 6, "x": 2.55, "y": 8.3}}  # its floor-1 desk overlapped trends/tutor

# ---------- «ينتظرك» ----------
KEYS = [  # (regex on the item text, key, item, reason, fix)
    (r"Buffer.*(Reconnect|إعادة ربط)", "buffer-reconnect", "Buffer: إعادة ربط", "النسخة الجديدة تطلب رفع الملف (upload_asset) والصلاحية الحالية ترفض، ففترات تيك توك ما تنشر",
     "Settings ← Connectors ← Buffer ← Reconnect (وافق على صلاحية رفع الملفات)"),
    (r"ElevenLabs", "elevenlabs", "ElevenLabs: فاتورة ما انسددت", "الاشتراك موقّف (payment_issue)",
     "elevenlabs.io ← Subscription ← سدّد آخر فاتورة، وقول «جاهز»"),
    (r"سوق المنامة|شورت السوق", "souq", "شورت «سوق المنامة»: جولة 10 ولا أرشيف؟", "الجولة 9: الناقد 8.6 والصريح 7، وعدّى حد الـ3 جولات",
     "قول «جولة 10» (تصليح المقارنة بالحقيقي + هوك متحرك) أو «أرشف»"),
    (r"إنستغرام حياتي", "instagram", "إنستغرام «حياتي»: تحقق فيسبوك", "النشر فشل، وفيسبوك يطلب تحقق «جرّب جهازًا آخر» (كروم ما قدر يكمّل)",
     "ادخل facebook.com من جوالك بحساب الصفحة وكمّل التحقق"),
    (r"Cloudflare|R2", "r2", "مفتاح Cloudflare R2", "ننقل الفيديوهات لـ R2 وما فيه مفتاح",
     "إعدادات البيئة ← Network secrets ← host api.cloudflare.com (صلاحية R2 Edit)، وقول «جاهز»"),
    (r"@claude|Anthropic", "anthropic", "أكشن @claude بـ GitHub", "مفتاح Anthropic مرفوض", "مفتاح Anthropic جديد + رصيد بأسرار GitHub Actions"),
    (r"منشور.*فاشل|فاشلة مكررة|فاشلين", "buffer-failed", "Buffer: منشورات فاشلة مكررة", "النسخ الأصلية انرسلت والفاشلة باقية بالطابور",
     "وافق على حذفها (6b0d1c2f… · 6afae260… شورت المحرق · 6afae25f… شورت الدينار) أو احذفها من Buffer"),
    (r"تيك توك.*Content Posting|Content Posting", "tiktok-api", "موافقة تيك توك (Content Posting API)", "قيد المراجعة", "ما عليك شي الحين: ننتظر تيك توك"),
    (r"Higgsfield|المكتب الواقعي", "higgsfield", "المكتب الواقعي", "رصيد Higgsfield 0.1", "قول «ج» (3D ببلاش) أو اشحن Higgsfield"),
    (r"الأيتام|سيرة آل البيت ح1", "seerat-ep1", "سيرة آل البيت ح1 «الأيتام»", "9/10 ويحتاج مراجعة شرعية",
     "مراجعة الشيخ + موافقتك: shno-islamic/shorts/003-itam/short.mp4"),
    (r"اربط قناة «سيرة", "seerat-buffer", "Buffer: قناة «سيرة آل البيت»", "القناة مو مربوطة فما تنجدول تلقائي", "Buffer ← Channels ← اربط «سيرة آل البيت»"),
    (r"idarati|Supabase", "supabase", "Supabase: مشروع idarati موقّف", "حد المشاريع المجانية 2، والإرجاع انرفض", "وقّف مشروع ثاني أو رقّي الخطة، بعدها نرجّعه"),
    (r"short-043", "short-043", "short-043 مرفوع مرتين على يوتيوب", "كلود ما يقدر يحذف من يوتيوب",
     "احذف وحدة من Studio (يفضّل القديمة بدون بمبر حياتي، إلا لو مشاهداتها أكثر)"),
    (r"App Store Connect", "appstore", "App Store Connect · حياتي", "أسئلة تقييم العمر الجديدة (مشاركة الموقع، المواعدة)",
     "App Information ← جاوب الأسئلة قبل 15 يناير 2027"),
    (r"براندات|brands-after-publish", "brands", "حلقات البراندات بعد النشر (5 و12 و19 ديسمبر)", "خطوات Studio ما لها API",
     "الصق shno-chrome/brands-after-publish.txt بكروم (الغلاف + الترجمة + شاشة النهاية + Paid promotion)"),
    (r"Blender على الماك|الجالبوت", "blender-mac", "Blender على الماك: الجالبوت جولة 8", "آخر درجة 8/10، والرندر على جهازك",
     "شغّل البرومبت الجاهز وارفع PNG (+ صور الجولة 2 للبوم والميناء)"),
    (r"Related video", "related", "كروم: Related video لـ 3 شورتات", "خطوة Studio ما لها API", "الغوص واسم المنامة ← L1، هرمز ← L8، والصق النتيجة"),
    (r"kit_fresh", "kit-fresh", "اقتراح R&D: kit_fresh.py بوابة إلزامية", "مسك 27/27 غلط بمحاكاة جولة F1",
     "وافق أو ارفض (التفاصيل: shno-academy/rnd/2026-12-10.md)"),
]


BEST = {}


def latest_reviews(key):
    """'الصريح 8/10 (r13) · الناقد 9.2/10 (r13)' from the newest honest/critic files of a project."""
    base = "shno-films/" + key if key in ("souq-manama-blender",) else "shno-episodes/" + key
    out = []
    files = git("ls-files", "--", base).split()
    for lab, rx in (("الصريح", r"(honest|rater)[^/]*\.md$"), ("الناقد", r"critic[^/]*\.md$")):
        cand = []
        for f in files:
            if re.search(rx, f) and "script" not in f:
                m = re.search(r"-r(\d+)\.md$", f)
                cand.append((int(m.group(1)) if m else 0, f))
        if cand:
            n, f = max(cand)
            sc = score_of(f)
            if sc:
                out.append(f"{lab} {sc}/10" + (f" (r{n})" if n else ""))
    return " · ".join(out)


def first_seen(snippet, path):
    s = snippet.strip()[:40]
    if not s:
        return None
    out = git("log", "--reverse", "--format=%cs", "-S", s, "--", path, timeout=60).split()
    return out[0] if out else None


def tables(md, heading):
    m = re.search(rf"^## [^\n]*{heading}[^\n]*\n(.*?)(?=^## |\Z)", md, re.S | re.M)
    rows = []
    if not m:
        return rows
    for ln in m.group(1).splitlines():
        if ln.startswith("|") and not re.match(r"^\|\s*-", ln):
            rows.append([c.strip() for c in ln.strip().strip("|").split("|")])
    return rows[1:]  # drop the header row


def clean(s):
    return re.sub(r"\*\*|`", "", s or "").strip()


def pending():
    rows, seen = [], {}

    def add(text, since, reason=None, fix=None, src="", fixed=False):
        key = None
        for rx, k, it, rs, fx in KEYS:
            if re.search(rx, text):
                key, item, reason, fix = k, it, rs, fx
                break
        if key is None:
            key = text[:30]
            head, _, rest = re.split(r"(:|：| — )", text, 1)[0], None, text
            item = clean(head)[:90]
            reason = clean(reason) if reason else ""
            fix = clean(fix) if fix else clean(text[len(head):].lstrip(":： —"))[:220]
        if key in seen:
            r = seen[key]
            if since and not r.get("_fixed") and (not r["since"] or since < r["since"]):
                r["since"] = since
            r["src"] = ", ".join(sorted(set((r["src"] + ", " + src).strip(", ").split(", "))))
            return
        r = {"item": item, "reason": reason, "fix": fix, "since": since or "", "kind": "owner", "src": src, "_fixed": fixed, "_key": key}
        seen[key] = r
        rows.append(r)

    op = SRC / "shno-ops" / "owner-pending.json"
    try:
        items = json.loads(op.read_text())
    except (OSError, ValueError):
        items = []
    for it in items:
        text = it if isinstance(it, str) else it.get("item", "")
        since = None if isinstance(it, str) else it.get("date")
        add(text, since or first_seen(text, "shno-ops/owner-pending.json"), src="owner-pending.json", fixed=bool(since))
    try:
        board = (SRC / "shno-ops" / "board.md").read_text()
    except OSError:
        board = ""
    # owner-pending.json is the authority. A board «واقف» row only counts when it matches an
    # owner-pending item, or it was written after owner-pending.json last changed. Anything that
    # was once in owner-pending and has since been removed (paid, done) never comes back.
    op_last = git("log", "-1", "--format=%cs", "--", "shno-ops/owner-pending.json").strip()
    op_hist = git("log", "-p", "--format=", "--", "shno-ops/owner-pending.json")
    op_gone = "\n".join(l[1:] for l in op_hist.splitlines() if l.startswith("-") and not l.startswith("---"))
    for c in tables(board, "واقف"):
        if len(c) < 3:
            continue
        text = clean(c[0]) + " " + clean(c[1])
        k = next((kk for rx, kk, *_ in KEYS if re.search(rx, text)), None)
        if k not in seen:
            rx = next((rx for rx, kk, *_ in KEYS if kk == k), None)
            if rx and re.search(rx, op_gone):
                continue  # removed from owner-pending (paid / resolved)
            m = re.search(r"من (\d{1,2})/(\d{1,2})", c[1])
            since = f"{NOW.year}-{int(m.group(2)):02d}-{int(m.group(1)):02d}" if m else first_seen(c[0], "shno-ops/board.md")
            if not since or not op_last or since[:10] <= op_last:
                continue
        else:
            since = None
        add(text, since, c[1], c[2], src="board.md")
    # held below 9 / stuck team work: board table rows whose blocker is a quality score, plus the remaster hold queue
    held = []
    for c in tables(board, "اللوحة"):
        if len(c) < 5 or not c[4] or c[4] in ("—", "-"):
            continue
        blk = clean(c[4])
        if re.search(r"ElevenLabs|الصوت", blk):
            for r in rows:
                if r["item"].startswith("ElevenLabs"):
                    r["reason"] += f" · يوقف: {clean(c[0])}"
            continue
        if re.search(r"صريح|ناقد|رعاة|firstview", blk + c[1]) and not re.search(r"سوق", c[0]):
            name = clean(c[0])
            key = next((k for k, t in PROJ.items() if t.strip("«»") in name or k in name), None)
            rev = latest_reviews(key) if key else ""
            now = max((e["rnd"] or 0 for e in BEST.values() if e["proj"][0] == key and (NOW - e["ts"]).total_seconds() <= WORK_H * 3600), default=0) if key else 0
            reason = f"{clean(c[1])} · {blk}"
            if rev:
                reason = f"آخر تقييم مسجّل: {rev}" + (f" · الجولة {now} شغّالة الحين" if now else "") + f" · اللوحة: {blk}"
            held.append({"item": name, "reason": reason,
                         "fix": f"الفريق يصلّح ({blk}) وبعدها صريح + ناقد جديد 9+ — ما يحتاجك" if "صريح" in blk or "رعاة" in blk else f"الفريق يصلّح «{blk}» — ما يحتاجك",
                         "since": first_seen(name[:30], "shno-ops/board.md") or "", "kind": "held", "src": "board.md"})
    try:
        hq = json.loads((SRC / "shno-publisher" / "queue-hold.json").read_text())
        if hq:
            held.append({"item": f"{len(hq)} شورت محجوز (تحت 9 أو قالب قديم)", "reason": "ما يدخلون الطابور لين يعدّون الناقد والصريح 9+",
                         "fix": "فريق إعادة البناء يشتغل عليهم دفعة دفعة — ما يحتاجك", "since": first_seen("hold_reason", "shno-publisher/queue-hold.json") or "",
                         "kind": "held", "src": "queue-hold.json"})
    except (OSError, ValueError):
        pass
    # order: the ones that block work today first, then newest; «nothing to do, just waiting» last
    PRI = ["buffer-reconnect", "elevenlabs", "souq", "instagram", "r2", "anthropic"]
    rows.sort(key=lambda r: r["since"] or "", reverse=True)
    rows.sort(key=lambda r: (r["fix"].startswith("ما عليك"), PRI.index(r["_key"]) if r["_key"] in PRI else 99))
    for r in rows:
        r.pop("_fixed", None)
        r.pop("_key", None)
    return rows + held, board


def approvals(board, prev, rows):
    """Dashboard «الموافقات» from the board (exit plan + ⛔ table) and owner-pending; keeps entries the board says nothing about."""
    out = []
    ex = {clean(c[0]): clean(c[1]) for c in tables(board, "الخروج من Buffer") if len(c) >= 2}
    yt = next((v for k, v in ex.items() if "يوتيوب" in k), "")
    tt = next((v for k, v in ex.items() if "تيك توك" in k), "")
    if yt:
        out.append({"name": "YouTube رفع تلقائي (Data API)", "state": "done" if "✅" in yt else "todo", "note": "auth OK " + re.sub(r"[^\d-]", "", yt) if "✅" in yt else yt})
    if tt:
        out.append({"name": "TikTok Content Posting API", "state": "done" if "✅" in tt else "todo", "note": "قيد المراجعة من 29/11 · ننتظر تيك توك" if "⏳" in tt else tt})
    keys = {r["item"] for r in rows}
    out.append({"name": "Buffer (النشر الحالي)", "state": "keys" if any(k.startswith("Buffer: إعادة ربط") for k in keys) else "done",
                "note": "يحتاج إعادة ربط بصلاحية رفع الملفات (فترات تيك توك واقفة)" if any(k.startswith("Buffer: إعادة ربط") for k in keys) else "شغّال"})
    ig = next((r for r in rows if r["item"].startswith("إنستغرام")), None)
    out.append({"name": "Instagram «حياتي»", "state": "keys" if ig else "done", "note": ig["fix"] if ig else "شغّال"})
    out.append({"name": "Instagram القناة", "state": "off", "note": "الحساب معطّل من ميتا · ملغى"})
    out += [p for p in prev if p.get("name") == "Google Search Console"]
    return out


def feed_items(best, old_feed, names):
    groups = {}
    for a, e in best.items():
        if (NOW - e["ts"]).total_seconds() > RECENT_H * 3600:
            continue
        t = task_text(e)
        g = groups.setdefault(t, {"ts": e["ts"], "who": []})
        g["ts"] = max(g["ts"], e["ts"])
        g["who"].append(a)
    gen = [{"t": g["ts"].strftime("%Y-%m-%d %H:%M"), "k": "team", "gen": True, "ids": g["who"],
            "text": t + " — " + "، ".join(names.get(i, i) for i in g["who"][:3]) + (f" +{len(g['who']) - 3}" if len(g["who"]) > 3 else "")}
           for t, g in groups.items()]
    keep = [f for f in old_feed if not f.get("gen")]
    allf = sorted(gen + keep, key=lambda f: f["t"], reverse=True)
    return allf[:24]


def main():
    of = SITE / "data" / "office.json"
    O = json.loads(of.read_text())
    try:
        D = json.loads((SITE / "data" / "dashboard.json").read_text())
    except (OSError, ValueError):
        D = {}
    ch = D.get("channel") or {}
    if ch:
        O["stats"] = {"subscribers": ch.get("subscribers"), "views": ch.get("views"), "videos": ch.get("videos"),
                      "tiktok_views": (D.get("tiktok") or {}).get("views"), "source": "data/dashboard.json",
                      "at": D.get("updated", "")[:16].replace("T", " ")}
    O["updated"] = NOW.strftime("%Y-%m-%d %H:%M")
    if not (SRC / ".git").exists():
        of.write_text(json.dumps(O, ensure_ascii=False, indent=1))
        print("office_sync: team repo not found, numbers only")
        return
    files = staff_files()
    try:
        P = json.loads((SRC / "shno-academy" / "promotions.json").read_text()).get("agents", {})
    except (OSError, ValueError):
        P = {}
    RN = {"trainee": "🌱 متدرب", "staff": "👤 موظف", "senior": "⭐ موظف أول", "expert": "🏅 خبير", "lead": "👑 رئيس قسم"}
    PERK = {"trainee": "شغله يمر على المشاهد الأول والناقد كامل", "staff": "يستلم مهام لحاله من لوحة العمليات",
            "senior": "يقترح دروس للكتاب (الأكاديمية تثبتها بالأرقام)", "expert": "يراجع شغل المتدربين بقسمه قبل الناقد",
            "lead": "يحضر اجتماع الشركة ممثل لقسمه، ورأيه يدخل بالقرار"}
    have = {a["id"] for a in O["agents"] + O.get("standby", [])}
    for aid, d in NEW_DESK.items():
        if aid in files and aid not in have:
            O["agents"].append(dict(d, id=aid, status="idle", task=""))
    for a in O["agents"]:
        if a["id"] in MOVE:
            a.update(MOVE[a["id"]])
    best = derive(collect_events())
    BEST.update(best)
    for a in O["agents"] + O.get("standby", []):
        aid = a["id"]
        f = files.get(aid)
        if f:
            c = contract(f.read_text())
            if c:
                a["contract"] = c
        if aid in SYSTEMS:
            a["system"] = True
            a["kind"] = SYSTEMS[aid]
        else:
            a.pop("system", None)
        r = P.get(aid)
        if r:
            a["rank"] = {"name": RN.get(r["rank"], r["rank"]), "points": r["points"], "perk": PERK.get(r["rank"], ""), "next": r.get("next")}
        e = best.get(aid)
        if e:
            t = task_text(e)
            h = (NOW - e["ts"]).total_seconds() / 3600
            a["last"] = e["ts"].strftime("%Y-%m-%d %H:%M")
            a["ev"] = f"{e['sha']} · {e['path'] or e['subj'][:80]}"
            if h <= WORK_H:
                a["status"], a["task"] = "working", t
            elif h <= RECENT_H:
                a["status"], a["task"] = "recent", f"{t} ({when_text(e['ts'])})"
            else:
                a["status"], a["task"] = "idle", f"جاهز · آخر شغل: {t} ({e['ts'].strftime('%d/%m')})"
        else:
            a["status"], a["task"], a["last"] = "idle", f"جاهز · ما فيه تسليم مسجّل بآخر {WINDOW_D} يوم", None
            a.pop("ev", None)
        if "when" in a:  # standby keeps its own desk-less state
            a["status"] = "standby" if a["status"] == "idle" else a["status"]
    staff = [a for a in O["agents"] + O.get("standby", []) if not a.get("system")]
    O["staff_total"] = len(staff)
    O["staff_files"] = len(files)
    rows, board = pending()
    O["pending"] = rows
    O["feed"] = feed_items(best, O.get("feed", []), {a["id"]: a["name"] for a in O["agents"] + O.get("standby", [])})
    O.pop("status_hash", None)
    of.write_text(json.dumps(O, ensure_ascii=False, indent=1))
    if D:
        D["approvals"] = approvals(board, D.get("approvals", []), rows)
        D["held"] = [{k: r[k] for k in ("item", "reason", "fix", "since")} for r in rows if r["kind"] == "held"]
        (SITE / "data" / "dashboard.json").write_text(json.dumps(D, ensure_ascii=False, indent=1))
    n = {s: sum(1 for a in staff if a["status"] == s) for s in ("working", "recent", "idle", "standby")}
    print(f"office_sync: {len(staff)} staff ({len(files)} files) · {n} · pending {sum(r['kind']=='owner' for r in rows)} owner + {sum(r['kind']=='held' for r in rows)} held")


if __name__ == "__main__":
    main()
