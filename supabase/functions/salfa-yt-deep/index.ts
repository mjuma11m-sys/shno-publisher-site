// DW-177: watch time, average view, subscribers, the retention curve and (when YouTube has prepared it) thumbnail
// impressions and CTR for every video, into public.salfa_video_stats. Google calls are read-only except one:
// it asks YouTube once to start preparing the daily "reach" report, which is the only source of CTR.
// Called only by the database itself with the X-Salfa-Cron key. It returns counts, never a token.
import { createClient } from "jsr:@supabase/supabase-js@2";

const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);

async function isCron(req: Request) {
  const k = req.headers.get("X-Salfa-Cron");
  if (!k) return false;
  const { data } = await admin.from("salfa_cron_key").select("key").eq("id", 1).maybeSingle();
  return !!data?.key && data.key === k;
}

async function accessToken(slug: string, secret: string) {
  const { data } = await admin.rpc("salfa_token_get", { p_slug: slug });
  const refresh = (typeof data === "string" && data) || Deno.env.get(secret) || "";
  if (!refresh) throw new Error("channel not connected");
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: Deno.env.get("YT_CLIENT_ID")!, client_secret: Deno.env.get("YT_CLIENT_SECRET")!, refresh_token: refresh, grant_type: "refresh_token" }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error("token: " + (j.error || r.status));
  return j.access_token as string;
}

const why = (j: any, s: number) => `${s} ${j?.error?.errors?.[0]?.reason || j?.error?.status || j?.error?.message || ""}`.trim().slice(0, 160);

// CTR lives only in the Reporting API: one job per channel, then one CSV a day.
async function reach(token: string) {
  const H = { Authorization: `Bearer ${token}` }, base = "https://youtubereporting.googleapis.com/v1/";
  const get = async (p: string, init: RequestInit = {}) => {
    const r = await fetch(base + p, { ...init, headers: { ...H, "Content-Type": "application/json" } });
    const j = await r.json(); if (!r.ok) throw new Error("reporting " + why(j, r.status)); return j;
  };
  const types = ((await get("reportTypes")).reportTypes || []).map((t: any) => t.id as string);
  const type = types.filter((t: string) => t.startsWith("channel_reach_basic")).sort().pop();
  if (!type) return { state: "no reach report type", types: types.length, videos: {} };
  let job = ((await get("jobs")).jobs || []).find((j: any) => j.reportTypeId === type);
  if (!job) {
    job = await get("jobs", { method: "POST", body: JSON.stringify({ reportTypeId: type, name: "salfa reach" }) });
    return { state: "job created, first report in about 48 h", videos: {} };
  }
  const latest: Record<string, any> = {};
  let page = "";
  do {
    const j = await get(`jobs/${job.id}/reports?pageSize=100` + (page ? `&pageToken=${page}` : ""));
    for (const r of j.reports || []) if (!latest[r.startTime] || latest[r.startTime].createTime < r.createTime) latest[r.startTime] = r;
    page = j.nextPageToken || "";
  } while (page);
  const videos: Record<string, { imp: number; clicks: number }> = {}; let days = 0;
  for (const r of Object.values(latest)) {
    if (!String(r.downloadUrl).startsWith("https://youtubereporting.googleapis.com/")) continue;
    const res = await fetch(r.downloadUrl, { headers: H }); if (!res.ok) continue;
    const [head, ...lines] = (await res.text()).trim().split("\n"); const c = head.split(",");
    const v = c.indexOf("video_id"), i = c.indexOf("video_thumbnail_impressions"), t = c.indexOf("video_thumbnail_impressions_ctr");
    if (v < 0 || i < 0 || t < 0) throw new Error("reach columns changed: " + head.slice(0, 200));
    days++;
    for (const l of lines) {
      const f = l.split(","), o = videos[f[v]] ??= { imp: 0, clicks: 0 };
      o.imp += Number(f[i]) || 0; o.clicks += (Number(f[i]) || 0) * (Number(f[t]) || 0);
    }
  }
  return { state: "ok", days, videos };
}

Deno.serve(async (req) => {
  if (req.method !== "POST" || !(await isCron(req))) return json({ error: "unauthorized" }, 401);
  const body = await req.json().catch(() => ({}));
  const { data: ch } = await admin.from("salfa_channels").select("slug,yt_channel_id,token_secret").eq("slug", String(body.channel || "shno")).maybeSingle();
  if (!ch) return json({ error: "unknown channel" }, 400);
  const end = day(Date.now()), start = day(Date.now() - 365 * 86400_000), start90 = day(Date.now() - 90 * 86400_000);
  const log = async (ok: boolean, detail: Record<string, unknown>) => {
    await admin.from("salfa_deep_runs").insert({ channel: ch.slug, ok, detail });
    return json({ ok, ...detail }, ok ? 200 : 502);
  };
  try {
    const token = await accessToken(ch.slug, ch.token_secret);
    const report = async (q: Record<string, string>) => {
      for (let n = 0; ; n++) {                                   // YouTube answers 500 now and then: try three times
        const r = await fetch("https://youtubeanalytics.googleapis.com/v2/reports?" + new URLSearchParams({ ids: "channel==" + ch.yt_channel_id, startDate: start, endDate: end, ...q }), { headers: { Authorization: `Bearer ${token}` } });
        const j = await r.json(); if (r.ok) return (j.rows || []) as any[][];
        if (r.status < 500 || n === 2) throw new Error("analytics " + why(j, r.status));
        await new Promise((d) => setTimeout(d, 800 * (n + 1)));
      }
    };
    const errors: string[] = [];
    const soft = async <T>(name: string, f: () => Promise<T>, or: T) => { try { return await f(); } catch (e) { errors.push(name + ": " + (e as Error).message); return or; } };
    const kinds = { dimensions: "creatorContentType", metrics: "views,estimatedMinutesWatched,averageViewDuration,subscribersGained" };
    const year = await soft("year", () => report(kinds), []);
    const quarter = await soft("90d", () => report({ ...kinds, startDate: start90 }), []);
    const vids = await report({ dimensions: "video", metrics: "views,estimatedMinutesWatched,averageViewDuration,averageViewPercentage,subscribersGained,likes,shares,comments", sort: "-views", maxResults: "200" });
    const r = await soft("reach", () => reach(token), { state: "failed", videos: {} } as any);
    const now = new Date().toISOString();
    const rows = vids.map((v) => {
      const x = r.videos[v[0]];
      return { channel: ch.slug, video_id: v[0], views: v[1], minutes: v[2], avg_sec: v[3], avg_pct: v[4], subs: v[5], likes: v[6], shares: v[7], comments: v[8],
        impressions: x?.imp ?? null, ctr: x?.imp ? x.clicks / x.imp : null, retention: null as any, start_date: start, end_date: end, pulled_at: now };
    });
    const todo = rows.filter((x) => x.views >= 5).slice(0, 120); let curves = 0;
    const work = async () => {
      for (let x = todo.shift(); x; x = todo.shift()) {
        const id = x.video_id;
        const c = await soft("curve " + id, () => report({ dimensions: "elapsedVideoTimeRatio", metrics: "audienceWatchRatio", filters: "video==" + id }), []);
        if (c.length) { x.retention = c.map((p) => Math.round(p[1] * 1000) / 1000); curves++; }
      }
    };
    await Promise.all(Array.from({ length: 6 }, work));
    if (rows.length) { const { error } = await admin.from("salfa_video_stats").upsert(rows); if (error) throw new Error("db: " + error.message); }
    const obj = (a: any[][]) => Object.fromEntries(a.map((k) => [k[0], { views: k[1], hours: Math.round(k[2] / 6) / 10, avg_sec: k[3], subs: k[4] }]));
    return await log(true, { start, end, videos: rows.length, curves, year: obj(year), last90: obj(quarter), reach: { state: r.state, days: r.days ?? 0 }, errors: errors.slice(0, 6), error_count: errors.length });
  } catch (e) { return await log(false, { error: (e as Error).message }); }
});
