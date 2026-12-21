#!/usr/bin/env python3
"""DW-159 m2: upload kits (kit/ملف-الرفع.md of every episode) -> data/upload-kits.json (team-only, pushed by push_private.py).
The studio's «📦 ملفات الرفع» list shows each section with a copy button, replacing the Drive folder for titles/description/tags."""
import glob, json, os, re, datetime
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(os.path.dirname(HERE), "claude", "shno-episodes")
out = []
for p in sorted(glob.glob(os.path.join(SRC, "*", "kit", "ملف-الرفع.md")), reverse=True):
    t = open(p, encoding="utf-8").read()
    head = re.search(r"^#\s+(.+)$", t, re.M)
    secs = [{"h": m.group(1).strip(), "body": m.group(2).strip()} for m in re.finditer(r"^##[ \t]+([^\n]+)\n(.*?)(?=^##[ \t]|\Z)", t, re.M | re.S)]
    out.append({"id": p.split(os.sep)[-3], "title": re.sub(r"^Upload kit\s*[:·]\s*", "", head.group(1).strip()) if head else p.split(os.sep)[-3],
                "updated": datetime.date.fromtimestamp(os.path.getmtime(p)).isoformat(), "sections": secs})
json.dump(out, open(os.path.join(HERE, "data", "upload-kits.json"), "w", encoding="utf-8"), ensure_ascii=False)
print(len(out), "kits")
