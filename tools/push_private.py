#!/usr/bin/env python3
"""DW-167: internal data leaves the public site. Uploads each private file to public.salfa_private_files through the
salfa-private edge function; the pages read them back there (owner + salfa_admin_emails only).
  python3 tools/push_private.py --new-key   # makes a local key (never printed), prints SQL with its sha256 for execute_sql
  python3 tools/push_private.py             # uploads (key valid 24 h)"""
import hashlib, json, os, secrets, sys, urllib.request

NAMES = ["office-data.js", "office.json", "dashboard-data.js", "dashboard.json", "team-intel.json",
         "publish-queue.json", "tiktok-queue.json", "long-status.json", "long-queue.json", "upload-kits.json"]
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FN = "https://frowdhbazytcmwhrlnmv.supabase.co/functions/v1/salfa-private"
KEYF = os.path.expanduser("~/.salfa_upload_key")

if "--new-key" in sys.argv:
    k = secrets.token_urlsafe(32)
    fd = os.open(KEYF, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600); os.write(fd, k.encode()); os.close(fd)
    print("insert into public.salfa_upload_keys(hash) values ('%s');" % hashlib.sha256(k.encode()).hexdigest())
    sys.exit(0)
key = open(KEYF).read().strip()
for n in NAMES:
    p = os.path.join(HERE, "data", n)
    if not os.path.exists(p):
        continue
    body = json.dumps({"action": "put", "name": n, "body": open(p, encoding="utf-8").read()}).encode()
    req = urllib.request.Request(FN, body, {"Content-Type": "application/json", "X-Salfa-Upload": key, "User-Agent": "shno-research/1.0"})
    try:
        print(n, urllib.request.urlopen(req, timeout=60).read().decode()[:80])
    except Exception as e:
        print(n, "FAILED", getattr(e, "code", e))
