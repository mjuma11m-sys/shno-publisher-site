"""«مكتب حياتي» (DW-173): يبني صفحات المكتب من نفس قوالب مكتب سالفة (office3d.src.html / office.src.html)
بهوية «حياتي» وبيانات data/hayati-office.json (يكتبها hayati-ops/update_office.py بمستودع claude).
Usage: python3 tools/build_hayati_office.py"""
import json, os, re, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, "tools")
from shell import page

D = json.load(open("data/hayati-office.json"))
office = "window.OFFICE=" + json.dumps(D, ensure_ascii=False) + ";"
FLOORS = {1: ("hayati-office.html", "hayati-office-2d.html", "مكتب حياتي · الدور الأول"),
          2: ("hayati-office-f2.html", "hayati-office-2d-f2.html", "مكتب حياتي · الدور الثاني"),
          3: ("hayati-office-f3.html", "hayati-office-2d-f3.html", "مكتب حياتي · الدور الثالث"),
          4: ("hayati-office-f4.html", "hayati-office-2d-f4.html", "مكتب حياتي · الدور الرابع")}
DESC = {1: "مكتب «حياتي» الافتراضي، الدور الأول: الإدارة والمنتج والدعم والتصميم والنمو والمالية. فريق وكلاء ذكاء اصطناعي يشتغل على تطبيق «حياتي».",
        2: "مكتب «حياتي» الافتراضي، الدور الثاني: الهندسة والجوال والبيانات والجودة والأمن والإصدارات والعمليات.",
        3: "مكتب «حياتي» الافتراضي، الدور الثالث: القانونية والمحتوى والشراكات واللغات والأداء و«حياتي+».",
        4: "مكتب «حياتي» الافتراضي، الدور الرابع: التسويق، بقوانين صارمة لكل كلمة تطلع للناس."}

# the elevator nav: reuse build_pages.nav() as is (exec just its def, no page rebuild)
src = open("tools/build_pages.py").read()
ns = {"json": json, "FLOORS": FLOORS}
exec(re.search(r"(?ms)^def nav\(f, flat\):.*?(?=^page\()", src).group(0), ns)

# phones: the plan scrolls sideways inside .stage; RTL starts it on the right edge, so open it centred
CENTER = """<style>@media (max-width:760px){.stage>:not(svg){position:sticky;right:0;left:0;box-sizing:border-box;width:var(--sw,100%)}}</style><script>addEventListener("load",function(){var s=document.querySelector(".stage");if(!s||s.scrollWidth<=s.clientWidth)return;s.style.setProperty("--sw",s.clientWidth+"px");var m=s.scrollWidth-s.clientWidth;s.scrollLeft=getComputedStyle(s).direction=="rtl"?-m/2:m/2})</script>"""
COLORS = [("#ffbe28", "#E9B872"), ("#FFB81C", "#E9B872"), ("#0b1222", "#0A1A1E"), ("#0c1422", "#0A1A1E"), ("#1d2540", "#10262B")]
THEME = """<style>
:root{--bg:#0A1A1E;--bg2:#10262B;--card:#163238;--line:#1F3D43;--fg:#EFE8DA;--mut:#9EAEAF;--ac:#E9B872;--ac2:#F2CD94;--ok:#4FC79E;color-scheme:dark}
body{background:var(--bg);color:var(--fg)}
header.top,footer.bot{display:none}
.kpi small{display:block;color:var(--mut);font-size:.72rem;line-height:1.3}
</style>"""
# Hayati mark (brand/BRAND.md): sea tile, open pearl arc (your day), «ح», coral dot (you, now)
HLOGO = r"""function logoTex(sz){return tex(sz,sz,(x,w)=>{const r=w*0.22;x.fillStyle="#0E3B43";x.beginPath();x.moveTo(r,0);x.arcTo(w,0,w,w,r);x.arcTo(w,w,0,w,r);x.arcTo(0,w,0,0,r);x.arcTo(0,0,w,0,r);x.fill();
 const cx=w*0.5,cy=w*0.44,R=w*0.27;x.strokeStyle="#E8DCC4";x.lineWidth=w*0.045;x.lineCap="round";x.beginPath();x.arc(cx,cy,R,Math.PI*0.85,Math.PI*0.15+Math.PI*2);x.stroke();
 x.fillStyle="#FF6B4A";x.beginPath();x.arc(cx+R*Math.cos(Math.PI*0.15),cy+R*Math.sin(Math.PI*0.15),w*0.045,0,Math.PI*2);x.fill();
 x.fillStyle="#E8DCC4";x.font=`700 ${Math.round(w*0.3)}px 'IBM Plex Sans Arabic',Tajawal,sans-serif`;x.textAlign="center";x.textBaseline="middle";x.direction="rtl";x.fillText("ح",cx,cy+w*0.02);
 x.font=`700 ${Math.round(w*0.13)}px 'IBM Plex Sans Arabic',Tajawal,sans-serif`;x.fillText("حياتي",cx,w*0.87)})}"""
KPI = r'Object.values(s).map(k=>`<div class="kpi" title="المصدر: ${k.src}"><b><bdi dir="ltr">${k.v}</bdi></b><span>${k.label}</span>${k.src==="يحتاج ربط"?"<small>يحتاج ربط</small>":""}</div>`).join("")'

def must(t, old, new, n=None):
    if old not in t: raise SystemExit(f"template changed, not found: {old[:60]}")
    return t.replace(old, new) if n is None else t.replace(old, new, n)

def opt(t, old, new):
    return t.replace(old, new)  # upstream may already do this

def adapt(t, f, flat):
    other = f % len(FLOORS) + 1
    t = must(t, "data/office.json", "data/hayati-office.json")
    t = re.sub(r'\[\[(?:f\()?s\.subscribers.*?\.join\(""\)', lambda m: KPI, t, count=1)
    if "s.subscribers" in t: raise SystemExit("kpi line not replaced")
    t = must(t, "<h3>القناة <span", "<h3>التطبيق <span")
    t = must(t, "const KC={", 'const KC={team:"#6EC5C0",ticket:"#E9B872",qa:"#4FC79E",')
    t = must(t, "مكتب سالفة ستوديو", "مكتب حياتي")
    t = must(t, "فريق وكلاء الذكاء الاصطناعي حق قناة «شنو السالفة؟»", "فريق وكلاء الذكاء الاصطناعي حق تطبيق «حياتي»")
    t = must(t, "، وصاحب القناة يعتمد قبل النشر.", "، يشتغلون على تطبيق «حياتي»، والمالك يعتمد قبل أي نشر بالمتجر.")
    if flat:
        t = must(t, '.textContent="سالفة ستوديو"', '.textContent="حياتي"')
        t = must(t, 'href="studio-2d.html"', f'href="{FLOORS[other][1]}"')
        # wall sign: the site icon is Salfa's yellow «؟» -> draw the Hayati mark (sea tile, pearl arc, «ح», coral dot)
        t = must(t, 'el("image",{href:"assets/icon-192.png",x:-22,y:-22,width:44,height:44,transform:`translate(${lp[0]} ${lp[1]}) skewY(-26.57)`})',
                 'const g=el("g",{transform:`translate(${lp[0]} ${lp[1]}) skewY(-26.57)`});el("rect",{x:-22,y:-22,width:44,height:44,rx:10,fill:"#0E3B43"},g);el("path",{d:"M -11 -2 A 12 12 0 1 1 11 -2",fill:"none",stroke:"#E8DCC4","stroke-width":2.2,"stroke-linecap":"round"},g);el("text",{x:0,y:9,fill:"#E8DCC4","font-family":"IBM Plex Sans Arabic,Tajawal,sans-serif","font-weight":"700","font-size":"17","text-anchor":"middle"},g).textContent="ح";el("circle",{cx:12,cy:-12,r:3,fill:"#FF6B4A"},g)')
    else:
        t = must(t, 'x.fillText("سالفة ستوديو",512,110)', 'x.fillText("حياتي",512,110)')
        t = must(t, 'x.fillText("Salfa Studio",512,205)', 'x.fillText("HAYATI",512,205)')
        t, n = re.subn(r"function logoTex\(sz\)\{.*?\}\)\}\nconst LOGO", lambda m: HLOGO + "\nconst LOGO", t, count=1, flags=re.S)
        if not n: raise SystemExit("logo function changed")
        t = must(t, 'x.fillText("سالفة ستوديو",256,64)', 'x.fillText("حياتي",256,64)')
        t = must(t, 'x.fillText("شنو السالفة؟",512,130)', 'x.fillText("حياتي",512,130)')
        # entrance statue: Salfa's yellow «؟» bubble -> a sea disc with a pearl «ح» (no tail)
        t = must(t, "[sh,tail].forEach(s2=>", "[sh].forEach(s2=>")
        t = must(t, "const ym=M(0xffc21c,", "const ym=M(0x0e3b43,")
        t = must(t, 'x.fillStyle="#1d2540";x.font="900 210px Tajawal,\'IBM Plex Sans Arabic\',sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText("؟",128,140)',
                 'x.fillStyle="#E8DCC4";x.font="700 200px \'IBM Plex Sans Arabic\',Tajawal,sans-serif";x.textAlign="center";x.textBaseline="middle";x.direction="rtl";x.fillText("ح",128,140)')
        t = t.replace("0xffc21c", "0xe9b872")
        t = must(t, "سالفة ستوديو · المنامة، البحرين", "مكتب حياتي · المنامة، البحرين")
        t = must(t, '"الحلقة الجاية · الطابور · الأرقام"', '"التذاكر · الاختبارات · الإصدار"')
        # phones: title on its own line above the buttons instead of a squeezed column
        t = must(t, "@media (max-width:600px){.stage3d{height:64vh}", "@media (max-width:600px){.hud{flex-direction:column;align-items:stretch}.stage3d{height:64vh}")
        t = must(t, "frowdhbazytcmwhrlnmv.supabase.co", "gqpagtblgqxzwjgsrech.supabase.co")
        t = must(t, "قاعدة البيانات، دوال النشر (الطابور، إنستغرام حياتي)، والجدولة كل 10 دقايق", "قاعدة بيانات «حياتي» (المزامنة اختيارية، والبيانات محلية أول)")
        t = must(t, "موقع سالفة ستوديو والاستوديو", "صفحة المكتب هذي")
        t = must(t, "ملفات الفريق والفيديوهات الجاهزة للنشر", "ملفات الفريق")
        t = re.sub(r'\n <li><b>Buffer</b>.*?</li>', "", t, count=1)
        t = must(t, 'href="office-2d.html"', f'href="{FLOORS[f][1]}"')
        t = must(t, 'href="studio-floor.html"', f'href="{FLOORS[other][0]}"')
        t = re.sub(r'<span class="chip2 opt"><a href="studio3d-live.html"[^<]*</a></span>', "", t)
        # 6 teams per floor = up to 22 name tags: heads and anyone working/blocked keep their name, the rest show a dot until hovered or picked
        t = must(t, 'tg.className="tag3 "+a.status+(a.system?" sys":"");', 'tg.className="tag3 "+a.status+(a.system?" sys":"")+(a.head?" head":"");')
        t = must(t, '.tag3 .d{', '.tag3:not(.head):not(.working):not(.blocked):not(.sel):not(:hover):not(:focus-visible){font-size:0;padding:5px;gap:0}\n.tag3 .d{')
    # waiting-for-owner tickets: one line each (title bold, why muted), not one run-on paragraph
    t = must(t, '`<p style="margin:8px 0 0;color:var(--mut);font-size:.9rem">⏸ بالانتظار: ${D.standby.map(s=>`<b>${s.name}</b> (${s.when})`).join(" · ")}</p>`',
             '`<p style="margin:10px 0 2px;font-weight:700">⏸ تنتظر اختيارك</p><p style="margin:0 0 6px;color:var(--mut);font-size:.85rem">اكتب رقم التذكرة بالشات (مثل «ابدأ HY-001») ويبدأ الفريق.</p><ul style="margin:0;padding:0 18px 0 0;display:grid;gap:6px">${D.standby.map(s=>`<li><b>${s.name}</b><br><span style="color:var(--mut);font-size:.85rem">${s.when.replace("ينتظر اختيارك · ","")}</span></li>`).join("")}</ul>`')
    # every panel says which team the person sits in: a head lists the team, a specialist names the head
    t = must(t, '<dl class="ctr" style="margin:10px 0 0;display:grid;gap:6px;font-size:.88rem;line-height:1.6">',
             '<dl class="ctr" style="margin:10px 0 0;display:grid;gap:6px;font-size:.88rem;line-height:1.6">${a.org?`<div><dt style="color:var(--mut)">👥 القسم</dt><dd style="margin:0">${E(a.org)}</dd></div>`:""}${a.rating!=null?`<div><dt style="color:var(--mut)">⭐ تقييم ملف الموظف</dt><dd style="margin:0"><bdi dir="ltr">${a.rating}/10</bdi> ${a.rating>=9?"✅":"🔁 يتطوّر"}</dd></div>`:""}')
    # FLOORF keeps only this floor's agents: remember the whole team first so the intro does not say "21" for a 61-person team
    t = must(t, "window.FLOORF=function(d){d=JSON.parse(JSON.stringify(d));", "window.FLOORF=function(d){d=JSON.parse(JSON.stringify(d));d.staff_total=d.staff_total||d.agents.length;")
    t = opt(t, "<h3>الجاي</h3>", "<h3>آخر الأحداث</h3>")  # Salfa's "upcoming" list is our event log
    # owner rule: 12-hour times (clock + feed)
    t = opt(t, 'new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Bahrain",hour:"2-digit",minute:"2-digit"})',
             'new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Bahrain",hour:"numeric",minute:"2-digit",hour12:true})')
    # owner rule: 12-hour times everywhere a timestamp's clock part is printed (feed, toast, «updated»)
    t, n = re.subn(r'(\((?:D\.updated|s\.at)\|\|""\)|\b(?:f|it)\.t)\.slice\(11\)', r'H12(\1)', t)
    if n: t = must(t, "/*DATA*/", "/*DATA*/\nfunction H12(s){const m=/^(\\d\\d):(\\d\\d)/.exec(String(s||\"\").substring(11));if(!m)return \"\";const h=+m[1];return ((h%12)||12)+\":\"+m[2]+(h<12?\" AM\":\" PM\")}", 1)
    if ".slice(11)" in t: raise SystemExit("a 24-hour time is left")
    for a, b in COLORS: t = t.replace(a, b).replace(a.upper(), b)
    t = t.replace("company logo (Salfa Studio)", "company logo (Hayati)")
    m = re.search(r".{0,40}(سالفة|Salfa).{0,40}", t)
    if m: raise SystemExit("channel name left in hayati page: " + m.group(0))
    return t

T3, T2 = open("office3d.src.html").read(), open("office.src.html").read()
for f in FLOORS:
    lift = ns["nav"](f, False)
    for a, b in COLORS: lift = lift.replace(a, b)
    lift2 = ns["nav"](f, True)
    for a, b in COLORS: lift2 = lift2.replace(a, b)
    data = f"window.FLOOR={f};" + office
    rm = f'<script>try{{if(matchMedia("(prefers-reduced-motion: reduce)").matches)location.replace("{FLOORS[f][1]}")}}catch(e){{}}</script>'
    back = '<p style="margin:10px 16px;font-size:14px"><a href="building.html" style="color:var(--ac)">← رجوع للمبنى</a> · <b style="color:var(--fg)">حياتي</b> · فريق التطبيق</p>'
    page(FLOORS[f][0], FLOORS[f][2] + " · حياتي", DESC[f], rm + THEME + lift + back + adapt(T3, f, False).replace("/*DATA*/", data), nav="building.html")
    page(FLOORS[f][1], FLOORS[f][2] + " (مسطّح) · حياتي", DESC[f], THEME + lift2 + back + adapt(T2, f, True).replace("/*DATA*/", data) + CENTER, nav="building.html")
print("built", [v[0] for v in FLOORS.values()] + [v[1] for v in FLOORS.values()])
