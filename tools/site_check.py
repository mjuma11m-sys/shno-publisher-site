"""After every build: (1) sitemap.xml — one entry per page, lastmod of static pages = last git commit of its source;
(2) local link check — every href/src in *.html must exist. Run: python3 tools/site_check.py (exit 1 on broken links)."""
import glob, os, re, subprocess, sys
BASE = "https://salfa-studio.vercel.app/"

SHALLOW = subprocess.run(["git", "rev-parse", "--is-shallow-repository"], capture_output=True, text=True).stdout.strip() == "true"

def git_day(f):
    if SHALLOW: return None    # a shallow clone dates every old file to its first commit; keep the date already in the sitemap
    out = subprocess.run(["git", "log", "-1", "--format=%cs", "--", f], capture_output=True, text=True).stdout.strip()
    return out or None

def sitemap():
    sm = open("sitemap.xml", encoding="utf-8").read()
    urls = {}
    for loc, rest in re.findall(r"<url><loc>([^<]*)</loc>(.*?)</url>", sm, re.S):
        urls[loc] = rest                                  # later entries win, duplicates collapse
    for loc in list(urls):
        p = loc.replace(BASE, "") or "index.html"
        if re.match(r"(episode|short|topic)-", p): continue    # dated by publish day in build_episodes.py
        src = p.replace(".html", ".src.html") if os.path.exists(p.replace(".html", ".src.html")) else p
        d = git_day(src) if os.path.exists(src) else None
        if d: urls[loc] = re.sub(r"<lastmod>[^<]*</lastmod>", "", urls[loc]) + f"<lastmod>{d}</lastmod>"
    head = sm.split("<url>", 1)[0]
    open("sitemap.xml", "w", encoding="utf-8").write(head + "".join(f"<url><loc>{l}</loc>{r}</url>" for l, r in urls.items()) + "</urlset>\n")
    return len(urls)

def links():
    bad = []
    for f in sorted(glob.glob("*.html")):
        if f.endswith(".src.html") or f.startswith("google"): continue
        for h in re.findall(r'(?:href|src)="([^"#?]+)', open(f, encoding="utf-8", errors="ignore").read()):
            if h.startswith(("http", "mailto:", "tel:", "data:", "//", "javascript:", "blob:", "/_vercel/")) or "${" in h or "'+" in h or h == "/": continue
            if not os.path.exists(h.lstrip("/")): bad.append(f"{f}: {h}")
    return bad

if __name__ == "__main__":
    n = sitemap(); bad = links()
    print(f"sitemap {n} urls · broken links {len(bad)}")
    for b in bad: print("  ✗", b)
    sys.exit(1 if bad else 0)
