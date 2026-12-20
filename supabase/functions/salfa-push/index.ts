// DW-167 r8: Web Push for «سالفة ستوديو». VAPID keys are generated on first use and live only in public.salfa_push_keys (service role).
//   anyone: {action:"key"} -> {pub} · {action:"subscribe", sub} · {action:"unsubscribe", endpoint}
//   cron (X-Salfa-Cron): {action:"auto"} -> notifies once per new long episode (first run = baseline only)
//   owner/admin (JWT): {action:"notify", title, body, url} -> sends to every subscriber · {action:"count"}
// Hardening: only real push-service hosts are accepted as endpoints, at most MAX_SUBS subscribers.
import { createClient } from "jsr:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const ORIGINS = ["https://salfa-studio.vercel.app", "https://mjuma11m-sys.github.io"];
const MAX_SUBS = 5000;
const HOSTS = /^(fcm\.googleapis\.com|web\.push\.apple\.com|[a-z0-9-]+\.push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com|updates\.push\.services\.mozilla\.com)$/i;
function cors(req: Request) {
  const o = req.headers.get("Origin") || "";
  return { "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0], "Access-Control-Allow-Headers": "authorization, content-type, apikey",
    "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin", "Content-Type": "application/json", "Cache-Control": "no-store" };
}
const J = (h: Record<string, string>, b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: h });
async function adminEmail(req: Request) {
  const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!jwt) return null;
  const { data } = await admin.auth.getUser(jwt);
  const email = data.user?.email?.toLowerCase() || "";
  if (!email || !data.user?.email_confirmed_at) return null;
  if (email === (Deno.env.get("OWNER_EMAIL") || "").trim().toLowerCase()) return email;
  const { data: row } = await admin.from("salfa_admin_emails").select("email").eq("email", email).maybeSingle();
  return row ? email : null;
}
async function keys() {
  const { data } = await admin.from("salfa_push_keys").select("pub, priv").eq("id", 1).maybeSingle();
  if (data) return data as { pub: string; priv: string };
  const k = webpush.generateVAPIDKeys();
  await admin.from("salfa_push_keys").insert({ id: 1, pub: k.publicKey, priv: k.privateKey });
  const { data: again } = await admin.from("salfa_push_keys").select("pub, priv").eq("id", 1).maybeSingle();
  return again as { pub: string; priv: string };
}
function okHost(ep: string) { try { const u = new URL(ep); return u.protocol === "https:" && HOSTS.test(u.hostname); } catch { return false; } }
async function sendAll(subs: { endpoint: string; p256dh: string; auth: string }[], payload: { title: string; body: string; url: string }) {
  const k = await keys();
  webpush.setVapidDetails("mailto:" + (Deno.env.get("OWNER_EMAIL") || "noreply@example.com"), k.pub, k.priv);
  let sent = 0, gone = 0;
  await Promise.all(subs.map(async (s) => {
    try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 86400 }); sent++; }
    catch (e: any) { if (e?.statusCode === 404 || e?.statusCode === 410) { gone++; await admin.from("salfa_push_subs").delete().eq("endpoint", s.endpoint); } }
  }));
  return { sent, gone };
}
const okSub = (s: any) => s && typeof s.endpoint === "string" && s.endpoint.length < 1000 && okHost(s.endpoint) &&
  typeof s.keys?.p256dh === "string" && s.keys.p256dh.length < 200 && typeof s.keys?.auth === "string" && s.keys.auth.length < 100;

Deno.serve(async (req) => {
  const h = cors(req);
  if (req.method === "OPTIONS") return new Response(null, { headers: h });
  if (req.method !== "POST") return J(h, { error: "method" }, 405);
  const b = await req.json().catch(() => ({}));
  if (b.action === "key") return J(h, { pub: (await keys()).pub });
  if (b.action === "subscribe") {
    if (!okSub(b.sub)) return J(h, { error: "bad request" }, 400);
    const { count } = await admin.from("salfa_push_subs").select("endpoint", { count: "exact", head: true });
    if ((count || 0) >= MAX_SUBS) return J(h, { error: "full" }, 429);
    const { error } = await admin.from("salfa_push_subs").upsert({ endpoint: b.sub.endpoint, p256dh: b.sub.keys.p256dh, auth: b.sub.keys.auth });
    return error ? J(h, { error: "write failed" }, 500) : J(h, { ok: true });
  }
  if (b.action === "unsubscribe") {
    if (typeof b.endpoint !== "string") return J(h, { error: "bad request" }, 400);
    await admin.from("salfa_push_subs").delete().eq("endpoint", b.endpoint);
    return J(h, { ok: true });
  }
  if (b.action === "count" || b.action === "notify") {
    if (!(await adminEmail(req))) return J(h, { error: "unauthorized" }, 401);
    const { data: subs } = await admin.from("salfa_push_subs").select("endpoint, p256dh, auth");
    if (b.action === "count") return J(h, { subscribers: (subs || []).length });
    const title = String(b.title || "").slice(0, 80), body = String(b.body || "").slice(0, 160), url = String(b.url || "/");
    if (!title || !/^\/[^\/]|^\/$/.test(url)) return J(h, { error: "bad request" }, 400);
    const { sent, gone } = await sendAll(subs || [], { title, body, url });
    return J(h, { sent, removed: gone });
  }
  if (b.action === "auto") { // pg_cron (X-Salfa-Cron): tells subscribers once when a NEW long episode appears on the site. First run only sets the baseline.
    const { data: ck } = await admin.from("salfa_cron_key").select("key").eq("id", 1).maybeSingle();
    const hk = req.headers.get("X-Salfa-Cron") || "";
    if (!ck || !hk || hk !== (ck as { key: string }).key) return J(h, { error: "unauthorized" }, 401);
    const r = await fetch("https://salfa-studio.vercel.app/data/episodes.json", { headers: { "Cache-Control": "no-cache" } });
    if (!r.ok) return J(h, { error: "episodes unreachable" }, 502);
    const eps = ((await r.json()) as { id: string; title: string; published: string }[]).filter((e) => e.id && e.title && e.published);
    if (!eps.length) return J(h, { ok: true, note: "no episodes" });
    const top = eps.reduce((a, c) => (c.published > a.published ? c : a));
    const { data: st } = await admin.from("salfa_push_state").select("last_id").eq("id", 1).maybeSingle();
    const save = () => admin.from("salfa_push_state").upsert({ id: 1, last_id: top.id, updated_at: new Date().toISOString() });
    if (!st) { await save(); return J(h, { ok: true, baseline: top.id }); }
    if ((st as { last_id: string }).last_id === top.id) return J(h, { ok: true, note: "nothing new" });
    const fresh = Date.now() - new Date(top.published).getTime() < 36 * 3600 * 1000;
    await save();
    if (!fresh) return J(h, { ok: true, note: "new but old, not sent", id: top.id });
    const { data: subs } = await admin.from("salfa_push_subs").select("endpoint, p256dh, auth");
    const { sent, gone } = await sendAll(subs || [], { title: "حلقة جديدة: " + top.title.slice(0, 60), body: "شنو السالفة؟ · شوفها الحين", url: "/episode-" + top.id + ".html" });
    return J(h, { ok: true, id: top.id, sent, removed: gone });
  }
  return J(h, { error: "bad request" }, 400);
});
