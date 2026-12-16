"""Local cover lookup (DW-165 round 2): prefer media/covers/<id>.webp (+ <id>-640.webp for 16:9) over the i.ytimg.com URL.
Every <img> keeps the remote URL in data-alt; assets/nav.js swaps to it if the local file fails, then to the navy title fallback."""
import html, os

_E = html.escape


def has(i):
    return os.path.exists(f"media/covers/{i}.webp")


def wide(i, remote=None, alt="", w=320, h=180, sizes="(min-width:900px) 360px, 90vw", lazy=True, hi=False, cls=""):
    """16:9 cover (episodes). Local webp 640w/1280w with srcset, else the remote URL unchanged."""
    remote = remote or f"https://i.ytimg.com/vi/{i}/mqdefault.jpg"
    a = f' alt="{_E(alt)}"'
    c = f' class="{cls}"' if cls else ""
    load = ' loading="lazy"' if lazy else (' fetchpriority="high"' if hi else ' loading="eager"')
    if has(i):
        ss = (f' srcset="media/covers/{i}-640.webp 640w, media/covers/{i}.webp 1280w" sizes="{sizes}"'
              if os.path.exists(f"media/covers/{i}-640.webp") else "")
        return f'<img{c} src="media/covers/{i}.webp"{ss} data-alt="{_E(remote)}"{a}{load} width="{w}" height="{h}">'
    return f'<img{c} src="{_E(remote)}"{a}{load} width="{w}" height="{h}">'


def tall(i, remote, alt="", w=480, h=360, lazy=True):
    """9:16 cover (shorts): local 540w webp, else the remote URL."""
    a = f' alt="{_E(alt)}"'
    load = ' loading="lazy"' if lazy else ""
    if has(i):
        return f'<img src="media/covers/{i}.webp" data-alt="{_E(remote)}"{a}{load} width="540" height="960">'
    return f'<img src="{_E(remote)}"{a}{load} width="{w}" height="{h}">'


def abs_url(i, base, remote):
    return f"{base}media/covers/{i}.webp" if has(i) else remote
