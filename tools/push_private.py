#!/usr/bin/env python3
"""DW-167: internal data leaves the public site. Prints one SQL upsert per private file into
public.salfa_private_files; Claude runs it with the Supabase execute_sql tool (no key on disk).
The pages read the files back through the salfa-private edge function (owner + salfa_admin_emails only).
  python3 tools/push_private.py > /tmp/private.sql"""
import os, secrets

NAMES = ["office-data.js", "office.json", "dashboard-data.js", "dashboard.json", "team-intel.json",
         "publish-queue.json", "tiktok-queue.json", "long-status.json", "long-queue.json"]
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

for n in NAMES:
    p = os.path.join(HERE, "data", n)
    if not os.path.exists(p):
        continue
    body = open(p, encoding="utf-8").read()
    tag = "p" + secrets.token_hex(6)
    while f"${tag}$" in body:
        tag = "p" + secrets.token_hex(6)
    print(f"insert into public.salfa_private_files(name, body, updated_at) values ('{n}', ${tag}${body}${tag}$, now()) "
          f"on conflict (name) do update set body = excluded.body, updated_at = now();")
