"""Inject Vercel Web Analytics (static-site snippet) into every built page. Idempotent."""
import glob, os
TAG = '<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};window.va("beforeSend",function(e){e.url=e.url.split(/[?#]/)[0];return e});</script>\n<script defer src="/_vercel/insights/script.js"></script>'
MARK = '/_vercel/insights/script.js'
OLD = '<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script>\n<script defer src="/_vercel/insights/script.js"></script>'
# pages that receive OAuth codes/tokens or admin sessions: never tracked
SKIP = {"callback.html", "studio.html", "data-deletion.html"}

def run(root="."):
    n = 0
    for f in glob.glob(os.path.join(root, "**", "*.html"), recursive=True):
        if "/node_modules/" in f or f.endswith(".src.html"):
            continue
        h = open(f, encoding="utf-8").read()
        if os.path.basename(f) in SKIP:
            if MARK in h:
                open(f, "w", encoding="utf-8").write(h.replace(OLD + "\n", "").replace(TAG + "\n", ""))
            continue
        if OLD in h:  # upgrade the first version (no URL stripping)
            open(f, "w", encoding="utf-8").write(h.replace(OLD, TAG)); n += 1; continue
        if MARK in h or "</head>" not in h:
            continue
        open(f, "w", encoding="utf-8").write(h.replace("</head>", TAG + "\n</head>", 1))
        n += 1
    return n

if __name__ == "__main__":
    print("analytics injected:", run())
