"""Home page block (DW-165): latest episode as a full-bleed documentary hero, shorts rail, channel numbers, more episodes."""
import html, os
import covers as C


def nfasl(n):
    """Arabic count noun for «فصل»."""
    return "فصل" if n == 1 else "فصلين" if n == 2 else f"{n} فصول" if 3 <= n <= 10 else f"{n} فصلاً"


def home_strip(eps, shorts, kstrip, ardate, mmss, chcount=None):
    e_ = html.escape
    eps = [x for x in eps if os.path.exists(f"episode-{x['id']}.html")] or eps  # never link to a page that is not built
    shorts = [x for x in shorts if os.path.exists(f"short-{x['id']}.html")] or shorts
    f = eps[0]
    n = chcount(f) if chcount else 0
    meta = f'{mmss(f["secs"])} دقيقة' + (f" · {nfasl(n)}" if n else "")
    hero = C.wide(f["id"], f"https://i.ytimg.com/vi/{f['id']}/maxresdefault.jpg", w=1280, h=720, sizes="(min-width:1200px) 1160px, 100vw", lazy=False, hi=True)
    if 'data-alt=' not in hero:  # r7: maxresdefault 404s on some videos -> nav.js swaps to hqdefault (cover crops its bars)
        hero = hero.replace('<img ', f'<img data-alt="https://i.ytimg.com/vi/{f["id"]}/hqdefault.jpg" ', 1)
    feat = (f'<section class="feat" aria-labelledby="fh"><h1 id="fh" class="fh">آخر سوالف «شنو السالفة؟»</h1>'
            f'<div class="fcard"><a class="fimg" href="episode-{f["id"]}.html" tabindex="-1" aria-hidden="true">{hero}</a>'
            f'<div class="fcopy"><p class="kick">آخر حلقة · {ardate(f["published"])}</p><h2><a href="episode-{f["id"]}.html">{e_(f["title"])}</a></h2>'
            f'<p class="fmeta">{meta}</p>'
            f'<div class="btns"><a class="btn pri" href="episode-{f["id"]}.html">▶ شغّل الحلقة</a><a class="btn sec" href="episodes.html">كل الحلقات</a></div></div></div></section>')
    ls = "".join(f'<a class="ls" href="short-{x["id"]}.html">{C.tall(x["id"], x["thumb"])}<span>{e_(x["title"])}</span></a>' for x in shorts[:8])
    strip = (f'<section class="shorts"><h2 class="sec">آخر الشورتس</h2><div class="sstrip">{ls}</div>'
             f'<p class="u18976f"><a href="episodes.html#shorts">كل الشورتس ←</a></p></section>') if ls else ""
    lc = "".join(f'<a class="lc" href="episode-{x["id"]}.html">{C.wide(x["id"])}<b>{e_(x["title"])}</b><small>{ardate(x["published"])} · {mmss(x["secs"])} دقيقة</small></a>' for x in eps[1:4])
    more = (f'<section class="latest"><h2 class="sec">حلقات ثانية</h2><div class="lgrid">{lc}</div>'
            '<p class="u18976f"><a href="episodes.html">كل الحلقات والشورتس ←</a></p></section>') if lc else ""
    return '<link rel="stylesheet" href="assets/pg-index.css">' + feat + strip + kstrip + more
