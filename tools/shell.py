"""Shared page shell: takes index.html's header/footer and sets per-page title, description, canonical, Open Graph, hreflang and nav state."""
import html, json, re

BASE = "https://salfa-studio.vercel.app/"
_src = open("index.html").read()
MAIN = '<main id="main" tabindex="-1">'
HEAD, _rest = _src.split(MAIN, 1)
FOOT = "</main>" + _rest.split("</main>", 1)[1]

EN = [
    ("<header class=\"top\">", "<header class=\"top\" lang=\"en\" dir=\"ltr\">"),
    ("<footer class=\"bot\">", "<footer class=\"bot\" lang=\"en\" dir=\"ltr\">"),
    ("<span>سالفة ستوديو<small>Salfa Studio</small></span>", "<span>Salfa Studio<small>Shno Alsalfa channel</small></span>"),
    ('aria-label="القائمة"', 'aria-label="Menu"'),
    (">الحلقات</a>", ">Episodes</a>"), (">الشورتس</a>", ">Shorts</a>"), (">بحث</a>", ">Search</a>"),
    (">أفضل ما عندنا</a>", ">Best of</a>"), (">الجدول</a>", ">Schedule</a>"), (">من نحن</a>", ">About</a>"),
    (">أفكار</a>", ">Ideas</a>"), (">لوحة التحكم</a>", ">Dashboard</a>"), (">لوحة النشر</a>", ">Publisher</a>"), (">المكتب</a>", ">Office</a>"), (">دخول</a>", ">Sign in</a>"),
    ('aria-label="المزيد من الروابط"', 'aria-label="More links"'),
    (">اشترك بالقناة</a>", ">Subscribe</a>"),
    ("© 2026 سالفة ستوديو · أداة داخلية لقناة «شنو السالفة؟»", "© 2026 Salfa Studio · in-house tool for the «Shno Alsalfa?» channel"),
    ('aria-label="روابط الموقع"', 'aria-label="Site links"'),
    (">تواصل</a>", ">Contact</a>"), (">أعلن معنا</a>", ">Advertise</a>"), (">سيرة آل البيت</a>", ">Seerat Aal al-Bayt</a>"),
    (">سياسة الخصوصية</a>", ">Privacy policy</a>"), (">الشروط</a>", ">Terms</a>"), (">حذف البيانات</a>", ">Data deletion</a>"),
    ("</svg>يوتيوب ", "</svg>YouTube "), ("</svg>تيك توك</a>", "</svg>TikTok</a>"), (">للفريق</a>", ">Team</a>"),
]


def en_chrome(h):
    """English header/footer for LTR pages (idempotent). Adds a switch back to the Arabic site."""
    h = re.sub(r'<(header class="top"|footer class="bot") lang="ar" dir="rtl">', r"<\1>", h)
    for a, b in EN:
        h = h.replace(a, b)
    sw = '<a href="index.html" class="x" lang="ar" hreflang="ar">العربية</a>'
    if "hreflang=\"ar\">العربية" not in h and 'hreflang="en">English</a>' in h:
        h = h.replace('hreflang="en">English</a>', 'hreflang="en">English</a>' + sw, 1)
    return h


def page(path, title, desc, body, nav=None, image=None, og_type="website", ld=None, lang="ar"):
    e = lambda s: html.escape(s, quote=True)
    url = BASE + ("" if path == "index.html" else path)
    h = re.sub(r"<title>.*?</title>", f"<title>{e(title)}</title>", HEAD, count=1)
    h = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{e(desc)}">', h, count=1)
    h = re.sub(r'<link rel="canonical" href="[^"]*">', f'<link rel="canonical" href="{url}">', h, count=1)
    h = re.sub(r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{e(title)}">', h, count=1)
    h = re.sub(r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{e(desc)}">', h, count=1)
    if image:
        h = re.sub(r'<meta property="og:image" content="[^"]*">', f'<meta property="og:image" content="{image}">', h, count=1)
    h = re.sub(r'<meta property="og:type" content="[^"]*">', f'<meta property="og:type" content="{og_type}">', h, count=1)
    h = re.sub(r'\n?<meta (property="og:url"|name="twitter:card")[^>]*>|\n?<link rel="alternate" (hreflang|type="application/rss)[^>]*>', "", h)
    extra = (f'<meta property="og:url" content="{url}">\n<meta name="twitter:card" content="summary_large_image">\n'
             f'<link rel="alternate" hreflang="ar" href="{BASE}">\n<link rel="alternate" hreflang="en" href="{BASE}en.html">\n'
             f'<link rel="alternate" hreflang="x-default" href="{BASE}">\n'
             f'<link rel="alternate" type="application/rss+xml" title="حلقات شنو السالفة؟" href="{BASE}feed.xml">\n'
             f'<link rel="alternate" type="application/rss+xml" title="شورتس شنو السالفة؟" href="{BASE}feed-shorts.xml">')
    if ld is not None:
        h = re.sub(r'<script type="application/ld\+json">.*?</script>', "", h, flags=re.S)
        extra += f'\n<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>'
    h = h.replace("</head>", extra + "\n</head>", 1)
    h = h.replace(' aria-current="page"', "")
    if nav:
        h = re.sub(r'<a href="' + re.escape(nav) + r'"( class="[^"]*")?(?=[ >])', lambda m: f'<a href="{nav}"{m.group(1) or ""} aria-current="page"', h, count=1)
    foot = FOOT
    if lang != "ar":  # LTR page: English header/footer chrome too (DW-165 r3)
        h = h.replace('<html lang="ar" dir="rtl">', f'<html lang="{lang}" dir="ltr">', 1)
        h = h.replace('>تخطّى للمحتوى</a>', '>Skip to content</a>', 1).replace('<a class="skip"', '<a class="skip" lang="en"', 1)
        h, foot = en_chrome(h), en_chrome(foot)
    open(path, "w").write(h + MAIN + body + foot)


def stamp_index():
    """Give index.html the same og:url / hreflang / RSS links (idempotent)."""
    global HEAD
    h = re.sub(r'\n?<meta (property="og:url"|name="twitter:card")[^>]*>|\n?<link rel="alternate" (hreflang|type="application/rss)[^>]*>', "", _src)
    extra = (f'<meta property="og:url" content="{BASE}">\n<meta name="twitter:card" content="summary_large_image">\n'
             f'<link rel="alternate" hreflang="ar" href="{BASE}">\n<link rel="alternate" hreflang="en" href="{BASE}en.html">\n'
             f'<link rel="alternate" hreflang="x-default" href="{BASE}">\n'
             f'<link rel="alternate" type="application/rss+xml" title="حلقات شنو السالفة؟" href="{BASE}feed.xml">\n'
             f'<link rel="alternate" type="application/rss+xml" title="شورتس شنو السالفة؟" href="{BASE}feed-shorts.xml">')
    open("index.html", "w").write(h.replace("</head>", extra + "\n</head>", 1))
