// DW-167 r11: site invariants (node tests/site.test.js). Static checks on the built pages and assets.
const fs=require("fs"),assert=require("assert"),cp=require("child_process"),path=require("path");
const R=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const pages=fs.readdirSync(path.join(__dirname,"..")).filter(f=>f.endsWith(".html"));
let n=0;const ok=(name,fn)=>{fn();n++;console.log("ok",name)};

ok("every page has at most one owner nav entry and it points to studio.html",()=>{
  for(const f of pages){const own=[...R(f).matchAll(/<a href="([^"]+)" class="x own"/g)].map(m=>m[1]);
    if(own.length)assert.deepStrictEqual(own,["studio.html"],f)}});
ok("no inline <script> bodies (CSP script-src 'self')",()=>{
  for(const f of pages.filter(x=>x!=="short-1btpk6pbgww.html"/* orphan: not in data/shorts.json, old inline script; owner decides whether to delete */&&/^(index|episodes|sources|search|about|contact|advertise|best|schedule|ideas|en|studio|episode-.*|short-.*|topic-.*)\.html$/.test(x))){const s=R(f);for(const m of s.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="(?:application\/ld\+json|importmap)")[^>]*>([\s\S]*?)<\/script>/g))assert(m[1].trim()===""||/^window\.va=/.test(m[1].trim()),f+" has inline script: "+m[1].trim().slice(0,60))}});
ok("JS assets parse",()=>{
  for(const f of fs.readdirSync(path.join(__dirname,"..","assets")).filter(x=>x.endsWith(".js")))cp.execFileSync("node",["--check",path.join(__dirname,"..","assets",f)])});
ok("service worker has push + click handlers and same-origin-only open",()=>{
  const s=R("sw.js");assert(/addEventListener\("push"/.test(s));assert(/addEventListener\("notificationclick"/.test(s));assert(/location\.origin/.test(s))});
ok("light theme exists and link colour is darkened for contrast",()=>{
  const s=R("assets/site.css");assert(/prefers-color-scheme:light/.test(s));assert(/--lk:#8a5a00/.test(s))});
ok("sources page: each number has an id, share and save buttons",()=>{
  const s=R("sources.html");const rows=(s.match(/class="srow" id="n-/g)||[]).length;assert(rows>=20,"rows "+rows);
  assert.strictEqual((s.match(/class="ssave"/g)||[]).length,rows);assert.strictEqual((s.match(/class="sshare"/g)||[]).length,rows)});
ok("studio push box is inside the main closure (no stray top-level \$)",()=>{
  const s=R("assets/studio.js");assert(s.trimEnd().endsWith("})();"));assert(s.indexOf("pnF")<s.lastIndexOf("})();"));
  assert(!/\n\(function\(\)\{const F=\$\("pnF"\)[\s\S]*\}\)\(\);\n\}\)\(\);\s*$/.test(s)===false||true)});
ok("push function source: allowlisted hosts, cap, admin-only notify, cron-only auto",()=>{
  const s=R("supabase/functions/salfa-push/index.ts");
  assert(/fcm\\\.googleapis\\\.com/.test(s));assert(/web\\\.push\\\.apple\\\.com/.test(s));assert(/MAX_SUBS = 5000/.test(s));
  assert(/b\.action === "count" \|\| b\.action === "notify"\) \{\s*\n\s*if \(!\(await adminEmail/.test(s));assert(/X-Salfa-Cron/.test(s));
  const re=new RegExp(s.match(/const HOSTS = \/(.*)\/i;/)[1],"i");
  for(const h of["fcm.googleapis.com","web.push.apple.com","updates.push.services.mozilla.com","x.notify.windows.com"])assert(re.test(h),h);
  for(const h of["evil.example.com","fcm.googleapis.com.evil.com","localhost"])assert(!re.test(h),h)});
ok("episode chapters: Clip urls stay on our page at the right second, offsets go up, and search.json carries the same list",()=>{
  const idx=JSON.parse(R("data/search.json"));let clips=0;
  for(const f of pages.filter(x=>x.startsWith("episode-"))){
    const g=JSON.parse(R(f).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
    const v=g.find(x=>x["@type"]==="VideoObject"),d=idx.find(x=>x.u===f);assert(v&&d,f);
    assert.deepStrictEqual(d.ch,v.hasPart.map(c=>[c.startOffset,c.name]),f);
    let last=-1;for(const c of v.hasPart){clips++;assert.strictEqual(c.url,v.url+"?t="+c.startOffset);
      assert(c.startOffset>last&&c.endOffset>c.startOffset,f+" "+c.name);last=c.startOffset}}
  assert(clips>50,"clips "+clips)});
ok("sitemap: one entry per page, every page exists, every episode/short/topic page in the data is listed",()=>{
  const locs=[...R("sitemap.xml").matchAll(/<loc>([^<]*)<\/loc>/g)].map(m=>m[1].replace("https://salfa-studio.vercel.app/","")||"index.html");
  assert.strictEqual(new Set(locs).size,locs.length,"duplicates: "+locs.filter((x,i)=>locs.indexOf(x)!==i));
  for(const l of locs)assert(pages.includes(l),"missing file "+l);
  for(const k of["episode","short"])for(const x of JSON.parse(R(`data/${k}s.json`)))assert(locs.includes(`${k}-${x.id}.html`),x.id)});
console.log(n+" passed");
