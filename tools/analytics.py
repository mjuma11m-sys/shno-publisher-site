"""Inject Vercel Web Analytics (static-site snippet) into every built page. Idempotent."""
import glob, os
TAG = '<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script>\n<script defer src="/_vercel/insights/script.js"></script>'
MARK = '/_vercel/insights/script.js'

def run(root="."):
    n = 0
    for f in glob.glob(os.path.join(root, "**", "*.html"), recursive=True):
        if "/node_modules/" in f or f.endswith(".src.html"):
            continue
        h = open(f, encoding="utf-8").read()
        if MARK in h or "</head>" not in h:
            continue
        open(f, "w", encoding="utf-8").write(h.replace("</head>", TAG + "\n</head>", 1))
        n += 1
    return n

if __name__ == "__main__":
    print("analytics injected:", run())
