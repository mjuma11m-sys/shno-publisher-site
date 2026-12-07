"""Rebuild the data pages (office, office-2d, dashboard) and the static pages (about, en) from *.src.html + data/*.json.
Usage: python3 tools/build_pages.py"""
import json, os, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, "tools")
from shell import page, stamp_index

# «updated» follows the team's real state: when any status/task changed since the last build, stamp the time (Bahrain)
import hashlib, datetime as _dt
_O = json.load(open("data/office.json"))
_h = hashlib.sha1(json.dumps([[a.get("id"), a.get("status"), a.get("task")] for a in _O.get("agents", []) + _O.get("standby", [])],
                             ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:12]
if _O.get("status_hash") != _h:
    _O["status_hash"] = _h; _O["updated"] = _dt.datetime.now(_dt.timezone(_dt.timedelta(hours=3))).strftime("%Y-%m-%d %H:%M")
    open("data/office.json", "w").write(json.dumps(_O, ensure_ascii=False, indent=1))
office = "window.OFFICE=" + json.dumps(_O, ensure_ascii=False) + ";"
dash = "window.DASH=" + json.dumps(json.load(open("data/dashboard.json")), ensure_ascii=False) + ";"
OD = "مكتب افتراضي يعرض فريق وكلاء الذكاء الاصطناعي اللي يشتغل على قناة «شنو السالفة؟»: منو يشتغل، وشنو الجاي."
FLOORS = {1: ("office.html", "office-2d.html", "مكتب سالفة ستوديو"),
          2: ("studio-floor.html", "studio-2d.html", "الدور الثاني · استوديو الأنميشن والصوت"),
          3: ("films-floor.html", "films-2d.html", "الدور الثالث · استوديو الأفلام والمسلسلات"),
          4: ("admin-floor.html", "admin-2d.html", "الدور الرابع · الإدارة والمالية"),
          5: ("islamic-floor.html", "islamic-2d.html", "الدور الخامس · المحتوى الإسلامي"),
          6: ("teams-floor.html", "teams-2d.html", "الدور السادس · الفرق المتوازية")}
def nav(f, flat):
    urls = {k: (v[1] if flat else v[0]) for k, v in FLOORS.items()}
    names = {k: v[2] for k, v in FLOORS.items()}
    js = """<style>
#elev{position:fixed;inset:0;z-index:9999;pointer-events:none;display:flex}
#elev .d{flex:1;background:linear-gradient(90deg,#9aa3ad,#d5dbe1 40%,#aab2bb);transition:transform .7s cubic-bezier(.6,0,.3,1);box-shadow:inset 0 0 30px rgba(0,0,0,.25)}
#elev .l{transform:translateX(-101%)}#elev .r{transform:translateX(101%)}
#elev.shut .l,#elev.shut .r{transform:none}
#elev .ind{position:absolute;top:18%;left:50%;transform:translateX(-50%);background:#0c1422;color:#ffbe28;font:900 46px Tajawal,sans-serif;padding:8px 26px;border-radius:12px;opacity:0;transition:opacity .3s;direction:rtl}
#elev.shut .ind{opacity:1}
.chip2 button,.chip2 a,.liftbtn{pointer-events:auto}
.liftbtn{background:#ffbe28;color:#0c1422;border:0;border-radius:999px;font:700 14px inherit;padding:6px 12px;cursor:pointer}
#liftpanel{position:fixed;z-index:9998;top:84px;left:max(16px,env(safe-area-inset-left,0px));background:#1d2633;border:2px solid #9aa3ad;border-radius:14px;padding:12px;display:grid;gap:8px;box-shadow:0 10px 30px rgba(0,0,0,.4)}
#liftpanel b{color:#cbd5e1;font-size:12px;text-align:center}
#liftpanel button{width:200px;text-align:right;background:#0c1422;color:#fff;border:1px solid #475569;border-radius:10px;padding:8px 12px;font:600 13px inherit;cursor:pointer}
#liftpanel button.cur{border-color:#ffbe28;color:#ffbe28}
#liftpanel button span{display:inline-block;width:26px;height:26px;line-height:26px;text-align:center;border-radius:50%;background:#334155;margin-left:8px;font-weight:900}
@media (prefers-reduced-motion:reduce){#elev .d,#elev .ind{transition:none}}
</style><script>(function(){var F=%F%,U=%U%,N=%N%;
function lift(){var o=document.getElementById('elev');if(!o){o=document.createElement('div');o.id='elev';o.setAttribute('aria-hidden','true');o.innerHTML='<div class="d l"></div><div class="d r"></div><div class="ind"></div>';document.body.appendChild(o)}return o}
function go(t){if(t==F)return;var o=lift();o.querySelector('.ind').textContent=(t>F?'▲ ':'▼ ')+t;void o.offsetWidth;o.classList.add('shut');try{sessionStorage.setItem('liftArrive','1')}catch(e){}setTimeout(function(){location.href=U[t]},750)}
document.addEventListener('DOMContentLoaded',function(){var n=document.getElementById('floorname');if(n)n.textContent=N[F];
var arr=false;try{arr=sessionStorage.getItem('liftArrive')==='1';sessionStorage.removeItem('liftArrive')}catch(e){}
if(arr){var o=document.createElement('div');o.id='elev';o.className='shut';o.setAttribute('aria-hidden','true');o.innerHTML='<div class="d l"></div><div class="d r"></div><div class="ind"></div>';o.querySelector('.ind').textContent='● '+F;document.body.appendChild(o);setTimeout(function(){o.classList.remove('shut')},400);setTimeout(function(){o.remove()},1300)}
var l=document.getElementById('floorlink');if(!l)return;var b=document.createElement('button');b.type='button';b.className='liftbtn';b.textContent='🛗 المصعد · الدور '+F;b.setAttribute('aria-expanded','false');l.replaceWith(b);
var p=null;b.addEventListener('click',function(){if(p){p.remove();p=null;b.setAttribute('aria-expanded','false');return}
p=document.createElement('div');p.id='liftpanel';p.setAttribute('role','menu');p.innerHTML='<b>🛗 اختر الدور</b>';
Object.keys(U).sort(function(a,c){return c-a}).forEach(function(k){var x=document.createElement('button');x.type='button';x.setAttribute('role','menuitem');if(k==F)x.className='cur';x.innerHTML='<span>'+k+'</span>'+N[k];x.onclick=function(){go(+k)};p.appendChild(x)});
document.body.appendChild(p);b.setAttribute('aria-expanded','true')});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&p){p.remove();p=null}})})})()</script>"""
    return js.replace("%F%", str(f)).replace("%U%", json.dumps(urls)).replace("%N%", json.dumps(names, ensure_ascii=False))
page("office.html", "مكتب سالفة ستوديو · Salfa Studio", OD, nav(1, False) + open("office3d.src.html").read().replace("/*DATA*/", office), nav="office.html")
page("office-2d.html", "مكتب سالفة ستوديو (مسطّح) · Salfa Studio", OD, nav(1, True) + open("office.src.html").read().replace("/*DATA*/", office), nav="office.html")
FD = {2: "الدور الثاني بسالفة ستوديو: استوديو الرسومات وتحريك الشخصيات والصوتيات حق قناة «شنو السالفة؟».",
      3: "الدور الثالث بسالفة ستوديو: استوديو الأفلام والمسلسلات المتحركة (أفلام 3D، أنمي، كرتون) — أعمال أصلية.",
      4: "الدور الرابع بسالفة ستوديو: السجل التجاري والقانوني، المالية والمحاسبة، علاقات العملاء، والتقنية.",
      5: "الدور الخامس بسالفة ستوديو: قسم المحتوى الإسلامي — سيرة النبي ﷺ وأهل البيت (ع) والمناسبات والحكم، بمصادر موثقة ومراجعة قبل النشر.",
      6: "الدور السادس بسالفة ستوديو: الفرق المتوازية — البحث الدقيق، التدقيق، المونتاج، التغليف، الشورتات وإعادة البناء، والمتابعة والقوالب."}
for f in (2, 3, 4, 5, 6):
    page(FLOORS[f][0], FLOORS[f][2] + " · Salfa Studio", FD[f], nav(f, False) + open("office3d.src.html").read().replace("/*DATA*/", f"window.FLOOR={f};" + office), nav="office.html")
    page(FLOORS[f][1], FLOORS[f][2] + " (مسطّح) · Salfa Studio", FD[f], nav(f, True) + open("office.src.html").read().replace("/*DATA*/", f"window.FLOOR={f};" + office), nav="office.html")
page("dashboard.html", "لوحة التحكم · Salfa Studio", "أرقام قناة «شنو السالفة؟» الحقيقية من YouTube Data API: المشاهدات لكل فيديو، المواضيع، طابور النشر والموافقات.",
     open("dashboard.src.html").read().replace("/*DATA*/", dash), nav="dashboard.html")
page("about.html", "من نحن · شنو السالفة؟", "«شنو السالفة؟» قناة بحرينية تشرح القصص الكبيرة باللهجة البحرينية بمصدرين لكل رقم. شلون نشتغل، قواعدنا، وشلون نصحّح الغلط.",
     open("about.src.html").read(), nav="about.html")
page("en.html", "Salfa Studio · About in English", "Salfa Studio is the in-house tool that publishes the Bahraini channel «شنو السالفة؟» videos to its own YouTube and TikTok accounts. Scopes, data handling and policies.",
     open("en.src.html").read(), nav="en.html")
page("advertise.html", "أعلن معنا · شنو السالفة؟", "الإعلان والرعاية في قناة «شنو السالفة؟» على يوتيوب وتيك توك: الأرقام المباشرة، طرق التعاون، وشروطنا.", open("advertise.src.html").read())
page("contact.html", "تواصل معنا · شنو السالفة؟", "تواصل مع قناة «شنو السالفة؟»: تصحيح معلومة، سؤال، أو فكرة حلقة.", open("contact.src.html").read())
page("ideas.html", "أفكار الحلقات · شنو السالفة؟", "اقترح موضوع حلقة لقناة «شنو السالفة؟» وصوّت للأفكار اللي تعجبك.", open("ideas.src.html").read(), nav="ideas.html")
page("seerat.html", "سيرة آل البيت · قناة شقيقة من سالفة ستوديو", "قناة «سيرة آل البيت»: سيرة النبي ﷺ وأهل البيت (ع) والمناسبات والحِكم، بمصادر موثقة ومراجعة قبل النشر.",
     open("seerat.src.html").read().replace("/*DATA*/", open("data/seerat.json").read()), nav="about.html")
page("support.html", "ادعمنا · شنو السالفة؟", "شلون تدعم قناة «شنو السالفة؟» البحرينية: اشترك، شارك، علّق، واقترح مواضيع.", open("support.src.html").read(), nav="about.html")
page("studio3d.html", "سالفة ستوديو بالـ 3D · Salfa Studio", "صور مرندرة بـ Blender: مكتب سالفة ستوديو بنسخة واقعية، وأول لقطة 3D لقناة «شنو السالفة؟»: خريطة البحرين والدفان.", open("studio3d.src.html").read(), nav="office.html", image="https://salfa-studio.vercel.app/media/3d/office-real-v4.jpg")
stamp_index()
print("pages built")
page("studio.html", "النشر · Salfa Studio", "صفحة صاحب قناة «شنو السالفة؟» لنشر فيديوهات القناة على يوتيوب وتيك توك بعد مراجعتها.",
     open("studio.src.html").read())
s = open("studio.html").read()
if 'name="robots"' not in s:
    open("studio.html", "w").write(s.replace("</head>", '<meta name="robots" content="noindex">\n</head>', 1))
print("studio built")

# Offline fallback for the installed app (served by sw.js when there is no connection and the page is not cached)
page("offline.html", "ما فيه إنترنت · Salfa Studio", "الصفحة هذي تطلع لما ينقطع الإنترنت وأنت فاتح تطبيق سالفة ستوديو.",
     '<div class="wrap" style="padding-block:48px;text-align:center"><h1>ما فيه إنترنت 📡</h1>'
     '<p class="muted">الصفحات اللي فتحتها قبل تشتغل بدون إنترنت. هالصفحة للحين ما انحفظت.</p>'
     '<p style="margin-top:18px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">'
     '<a class="btn pri" href="/">الرئيسية</a><a class="btn sec" href="/episodes.html">الحلقات</a>'
     '<button class="btn sec" type="button" onclick="location.reload()">جرّب مرة ثانية</button></p></div>')
s = open("offline.html").read()
if 'name="robots"' not in s:
    open("offline.html", "w").write(s.replace("</head>", '<meta name="robots" content="noindex">\n</head>', 1))
print("offline built")

# «أفضل ما عندنا»: top 10 videos by real YouTube views (from data/dashboard.json) — the bio link page
import html as _h
_D = json.load(open("data/dashboard.json"))
_top = sorted(_D["videos"], key=lambda v: -v.get("views", 0))[:10]
def _href(v):
    for p in (f"short-{v['id']}.html", f"episode-{v['id']}.html"):
        if os.path.exists(p):
            return p
    return f"https://www.youtube.com/watch?v={v['id']}"
_cards = "".join(
    f'<a class="lc" href="{_href(v)}"><img src="https://i.ytimg.com/vi/{v["id"]}/{"hqdefault" if v["type"]=="short" else "mqdefault"}.jpg" alt="" loading="lazy" width="320" height="180">'
    f'<b>{_h.escape(v["title"].split("#")[0].strip())}</b><small>{v["views"]:,} مشاهدة · {"شورت" if v["type"]=="short" else "حلقة"} · {v["topic"]}</small></a>'
    for v in _top)
_best = f'''<style>.best{{padding-block:28px 8px;display:grid;gap:18px}}.best h1{{margin:0;font:900 clamp(1.6rem,3.6vw,2.4rem)/1.3 "Tajawal",sans-serif;text-wrap:balance}}
.best .lead{{color:var(--mut);margin:0;max-width:65ch}}.bgrid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}}
.bgrid .lc{{display:grid;gap:6px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:10px;color:var(--fg);text-decoration:none;min-width:0}}
.bgrid .lc img{{width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:10px;background:var(--bg2)}}.bgrid .lc small{{color:var(--mut)}}
.subbar{{display:flex;flex-wrap:wrap;gap:10px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px 18px}}</style>
<div class="wrap"><article class="best"><div><h1>أفضل ما عندنا 🔥</h1><p class="lead">أكثر 10 فيديوهات انشافت بقناة «شنو السالفة؟» على يوتيوب (أرقام حقيقية، تحديث {_D["updated"][:10]}). كل رقم بمصدرين، والصوت بالذكاء الاصطناعي.</p></div>
<div class="subbar"><b style="flex:1 1 200px">عجبك؟ القصة الجاية تنزل الأربعاء والأحد 8 بالليل.</b><a class="btn pri" href="https://www.youtube.com/@shnoalsalfa_bh?sub_confirmation=1" rel="noopener">🔔 اشترك بيوتيوب</a><a class="btn sec" href="https://www.tiktok.com/@shnoalsalfa_bh" rel="noopener">تيك توك</a></div>
<div class="bgrid">{_cards}</div></article></div>'''
page("best.html", "أفضل ما عندنا · شنو السالفة؟", "أكثر 10 فيديوهات انشافت بقناة «شنو السالفة؟» البحرينية: تاريخ البحرين، GTA بالأرقام، والخليج — بأرقام حقيقية من يوتيوب.", _best, nav="episodes.html")
print("best built")

import subprocess
try: subprocess.run([sys.executable, "tools/build_schedule.py"], timeout=120, check=False)  # refresh from Buffer; keeps the old file on failure
except Exception: pass
_sd = json.load(open("data/schedule.json")) if os.path.exists("data/schedule.json") else {"items": []}
sched = "window.SCHED=" + json.dumps(_sd, ensure_ascii=False) + ";"
page("schedule.html", "الجدول · Salfa Studio", "جدول نشر قناة «شنو السالفة؟»: الحلقات والبودكاست والشورتات المجدولة واللي انشرت على يوتيوب وتيك توك.",
     open("schedule.src.html").read().replace("/*DATA*/", sched), nav="dashboard.html")
import subprocess, sys
subprocess.run([sys.executable, "tools/site_check.py"])   # dedupe sitemap, date static pages, check links
