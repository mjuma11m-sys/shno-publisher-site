"""sitemap.xml with exactly one entry per page. Running it again on its own output changes nothing."""
import re

GENERATED = re.compile(r"(?:episode|short|topic)-[^/]*\.html$")   # rebuilt from the data on every run


def merge(xml, base, dated, defaults=()):
    """dated: {page: YYYY-MM-DD} set by this build. defaults: the same, used only when the page has no entry yet.
    Hand-kept pages stay as they are; a page listed twice keeps its latest date; generated pages not in dated are dropped."""
    urls = {}
    for loc, rest in re.findall(r"<url><loc>([^<]*)</loc>(.*?)</url>", xml, re.S):
        if GENERATED.search(loc):
            continue
        m = re.search(r"<lastmod>([^<]*)</lastmod>", rest)
        urls[loc] = max(urls.get(loc, ""), m.group(1) if m else "")
    for p, d in dict(defaults).items():
        urls.setdefault(base + p, d)
    urls.update({base + p: d for p, d in dated.items()})
    head = xml.split("<url>", 1)[0].replace("</urlset>", "").rstrip("\n")
    body = "".join(f"<url><loc>{u}</loc>" + (f"<lastmod>{d}</lastmod>" if d else "") + "</url>" for u, d in urls.items())
    return f"{head}{body}</urlset>\n"
