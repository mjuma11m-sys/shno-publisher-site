window.FLOOR=+document.body.dataset.floor;
(function(){var F=window.FLOOR||1;window.FLOORF=function(d){d=JSON.parse(JSON.stringify(d));d.zones=d.zones.filter(function(z){return (z.floor||1)===F});d.agents=d.agents.filter(function(a){return (a.floor||1)===F});if(F!==1)d.standby=[];return d};window.OFFICE=window.FLOORF(window.OFFICE)})();
(function(){var F=window.FLOOR||1,f0=window.FLOORF;document.addEventListener("DOMContentLoaded",function(){var e=document.getElementById("fshort");if(e)e.textContent=({1:"1 · المكتب",2:"2 · الأنميشن والصوت",3:"3 · الأفلام",4:"4 · الإدارة",5:"5 · الإسلامي",6:"6 · الفرق"})[F]||("الدور "+F)});window.FLOORF=function(d){var all=(d.feed||[]).slice().sort(function(a,b){return a.t<b.t?1:a.t>b.t?-1:0});d=f0(d);var ids={};d.agents.forEach(function(a){ids[a.id]=1});
 var mine=all.filter(function(x){return x.ids?x.ids.some(function(i){return ids[i]}):F===1});var lim=new Date(new Date((d.updated||"").replace(" ","T")+"+03:00").getTime()-48*3600e3).toISOString().slice(0,10);
 var fresh=mine.filter(function(x){return x.t.slice(0,10)>=lim});d.feed=fresh.length?mine:all.slice(0,6);d.feedGlobal=!fresh.length;return d};window.OFFICE=window.FLOORF(window.OFFICE)})();
(function(){
const D0=window.OFFICE;
const ST={working:["يشتغل الحين","#4cc38a"],recent:["سلّم آخر 48 ساعة","#7dd3fc"],idle:["جاهز","#a9b6cc"],scheduled:["مجدول","#ffbe28"],blocked:["موقف","#ef5350"],standby:["بالانتظار","#a9b6cc"]};
const STF=s=>ST[s]||ST.idle;
const EW=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const DM=t=>t?t.slice(8,10)+"/"+t.slice(5,7):"";
// one clock source for the chip, the ticker and every "قبل" (Bahrain time, 12-hour Arabic)
const BNOW=()=>{try{const p=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Bahrain",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(new Date()),g=t=>(p.find(x=>x.type===t)||{}).value;return `${g("year")}-${g("month")}-${g("day")} ${g("hour")==="24"?"00":g("hour")}:${g("minute")}`}catch(e){return ""}};
const T12=t=>{const m=/(\d{1,2}):(\d{2})/.exec(t||"");if(!m)return t||"";let h=+m[1];const ap=h<12?"ص":"م";h=h%12||12;return h+":"+m[2]+" "+ap};
const MINS=(a,b)=>Math.round((Date.parse((a||"").replace(" ","T")+":00")-Date.parse((b||"").replace(" ","T")+":00"))/6e4);
const AGO=t=>{const n=MINS(BNOW(),t);if(!(n>=0))return "";if(n<1)return "الحين";if(n<60)return "قبل "+n+" د";if(n<1440)return "قبل "+Math.round(n/60)+" س";const d=Math.round(n/1440);return "قبل "+d+(d>2&&d<11?" أيام":" يوم")};
const LT=t=>t?DM(t)+" · "+T12(t.slice(11)):"";
function legend1(){const el=document.getElementById("legend1");if(el)el.innerHTML=[["working","يشتغل"],["recent","سلّم مؤخراً"],["idle","جاهز"]].map(([k,l])=>`<span><i data-css="background:${ST[k][1]}"></i>${l}</span>`).join("")}

const FULLW=true;
function waiting(D){const el=document.getElementById("waiting");if(!el)return;const own=(D.pending||[]).filter(p=>p.kind!=="held");
 if(!own.length){el.hidden=true;return}el.hidden=false;
 const old=own.filter(p=>p.since).sort((a,b)=>a.since<b.since?-1:1)[0];
 const full=FULLW&&!window.FLOOR;
 if(!full){el.classList.add("badge");el.innerHTML=`<a class="wbadge" href="office.html#waiting">⏳ ينتظرك <b>${own.length}</b>${old?` · أقدم من ${DM(old.since)}`:""} ←</a>`;return}
 const row=p=>`<li><b>${EW(p.item)}</b><time datetime="${EW(p.since)}">${p.since?"من "+DM(p.since):""}</time><span class="why">${EW(p.reason)}</span><span class="fix">👉 ${EW(p.fix)}</span></li>`;
 const was=el.querySelector("details");const open=was?was.open:(location.hash==="#waiting"&&innerWidth>600);
 el.classList.add("badge");el.innerHTML=`<details${open?" open":""}><summary class="wbadge" title="اضغط تشوف القائمة">⏳ ينتظرك <b>${own.length}</b>${old?` · أقدم من ${DM(old.since)}`:""} ←</summary>
 <p class="src">من لوحة العمليات · تحديث <bdi>${EW(T12((D.updated||"").slice(11,16)))}</bdi></p>
 <ol class="wl clip" id="wl-own">${own.map(row).join("")}</ol>${own.length>6||(innerWidth<761&&own.length>4)?`<button type="button" class="wmore" data-l="wl-own">اعرض الكل (${own.length})</button>`:""}
 <p class="src"><a href="dashboard.html#held">شغل محجوز عند الفريق (ما يحتاجك) ← لوحة التحكم</a></p></details>`;
 el.querySelectorAll(".wmore").forEach(b=>b.addEventListener("click",()=>{document.getElementById(b.dataset.l).classList.remove("clip");b.remove()}))}
function workingText(D){const st=D.agents.filter(a=>!a.system),n=st.filter(a=>a.status==="working").length;if(n)return n===1?"واحد يشتغل الحين":n===2?"اثنين يشتغلون الحين":n+" يشتغلون الحين";const l=st.map(a=>a.last||"").sort().pop();if(!l)return "ما فيه شغل مفتوح";const m=MINS(BNOW(),l),d=Math.round(m/1440);return m>7*1440?"هادي من "+d+(d<11?" أيام":" يوم")+" · آخر تسليم: "+DM(l):"ما فيه شغل مفتوح · آخر تسليم: "+DM(l)}
function kpis(D){const s=D.stats||{},f=n=>n==null?"–":Number(n).toLocaleString("en-US");const k=document.getElementById("kpis");if(!k)return;
 k.innerHTML=[[f(s.subscribers),"مشترك يوتيوب"],[f(s.views),"مشاهدة يوتيوب"],[f(s.videos),"فيديو منشور"],[s.tiktok_views!=null?f(s.tiktok_views):(s.tiktok_views_7d!=null?f(s.tiktok_views_7d):"–"),s.tiktok_views!=null?"مشاهدة تيك توك (Buffer)":"تيك توك · 7 أيام"]].map(x=>`<div class="kpi"><b>${x[0]}</b><span>${x[1]}</span></div>`).join("")+(s.source?`<p data-css="grid-column:1/-1;margin:2px 0 0;color:var(--mut);font-size:.78rem">نفس أرقام <a href="dashboard.html">لوحة التحكم</a> · ${EW((s.at||"").slice(5,10).split("-").reverse().join("/"))} ${EW(T12((s.at||"").slice(11)))}</p>`:"");
 const u=document.getElementById("upd");if(u)u.textContent="تحديث "+DM(D.updated)}
function feedList(D){return (D.feed||[]).slice().sort((a,b)=>a.t<b.t?1:a.t>b.t?-1:0)}
function feed(D){const el=document.getElementById("feed");if(!el)return;const KC2={publish:"#8b5cf6",auto:"#f59e0b",report:"#10b981",team:"#4cc38a"};
 el.innerHTML=feedList(D).slice(0,12).map(f=>`<li><span class="dot" data-css="background:${KC2[f.k]||"#a9b6cc"}"></span><time>${DM(f.t)} · ${EW(T12(f.t.slice(11)))}</time><span>${EW(f.text)}</span></li>`).join("")}
(function(){const n=document.querySelector("nav.links"),a=n&&n.querySelector('a[aria-current]');if(!n||!a)return;const go=()=>{if(n.scrollWidth<=n.clientWidth)return;const r=a.getBoundingClientRect(),q=n.getBoundingClientRect();n.scrollLeft+=(r.left+r.width/2)-(q.left+q.width/2)};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();addEventListener("load",go);})();
const KC={publish:"#8b5cf6",auto:"#f59e0b",report:"#10b981"};
const stage=document.getElementById("stage"),tagsEl=document.getElementById("tags"),toastEl=document.getElementById("toast");
const RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function panels(D){
 {const w=document.getElementById("working");w.textContent=workingText(D);w.parentNode.classList.toggle("quiet",!D.agents.some(a=>!a.system&&a.status==="working"))}legend1();
 kpis(D);feed(D);waiting(D);intro(D);if(typeof ticker==="function")ticker();
}
function intro(D){const st=D.agents.filter(a=>!a.system),sy=D.agents.length-st.length;document.getElementById("agent").innerHTML=`<h3>الفريق</h3><p data-css="margin:0;color:var(--mut)"><b data-css="color:var(--fg)">${st.length} بهالدور من ${D.staff_total||st.length}</b> وكيل ذكاء اصطناعي${sy?` (+ ${sy} أنظمة آلية)`:""}، وصاحب القناة يعتمد قبل النشر.</p>${(D.standby||[]).length?`<p data-css="margin:8px 0 0;color:var(--mut);font-size:.9rem">⏸ بالانتظار: ${D.standby.map(s=>`<b>${E(s.name)}</b> (${E(s.when)})`).join(" · ")}</p>`:""}
 <div class="legend">${D.zones.map(z=>`<span class="pill"><i data-css="background:${E(z.color)}"></i>${E(z.name)}</span>`).join("")}</div>
 <div class="legend">${Object.entries(ST).filter(([k])=>st.some(a=>a.status===k)).map(([k,v])=>`<span class="pill"><i data-css="background:${v[1]};border-radius:50%"></i>${v[0]} · ${st.filter(a=>a.status===k).length}</span>`).join("")}</div>`;}
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function show(a,D){const z=D.zones.find(z=>z.id===a.zone)||{};
 document.getElementById("agent").innerHTML=`<div class="agent-head"><div class="avatar" data-css="background:${E(z.color)}">${E(a.name.replace(/^ال/,"").slice(0,1))}</div><div><h3 data-css="margin:0">${E(a.name)}</h3><p>${E(a.en)} · ${E(z.name||"")}${a.system?" · ⚙️ "+E(a.kind||"نظام آلي")+"، مو موظف":""}</p></div></div>
 <div class="task"><span class="pill"><i data-css="background:${STF(a.status)[1]};border-radius:50%"></i>${STF(a.status)[0]}</span><div data-css="margin-top:8px">${E(a.task)}</div></div>${a.contract?`<dl class="ctr" data-css="margin:10px 0 0;display:grid;gap:6px;font-size:.88rem;line-height:1.6"><div><dt data-css="color:var(--mut)">📊 الرقم اللي يملكه</dt><dd data-css="margin:0">${E(a.contract.kpi)}</dd></div><div><dt data-css="color:var(--mut)">📥 يستلم من</dt><dd data-css="margin:0">${E(a.contract.from)}</dd></div><div><dt data-css="color:var(--mut)">📤 يسلّم</dt><dd data-css="margin:0">${E(a.contract.to)}</dd></div><div><dt data-css="color:var(--mut)">✅ جاهز لما</dt><dd data-css="margin:0">${E(a.contract.done)}</dd></div></dl>`:""}${a.rank?`<div class="rank" data-css="margin:10px 0 0;padding:8px 10px;border:1px solid var(--line);border-radius:12px;font-size:.88rem;line-height:1.6"><b>${E(a.rank.name)}</b> · ${E(a.rank.points)} نقطة${a.rank.next===0?" · ⬆️ مستحق ترقية":a.rank.next?` · باقي ${E(a.rank.next)} للرتبة الجاية`:""}<br><span data-css="color:var(--mut)">${E(a.rank.perk)}</span></div>`:""}${a.last?`<p data-css="margin:8px 0 0;font-size:.85rem;color:var(--mut)">🕒 آخر شغل مسجّل: ${E(LT(a.last))}${a.ev?`<br><span dir="ltr" data-css="unicode-bidi:isolate;font-size:.78rem;overflow-wrap:anywhere">📎 ${E(a.ev)}</span>`:""}</p>`:""}`+tokFor(a.id);}
function clock(){const n=BNOW();const c=document.getElementById("clock");if(c&&n)c.textContent="البحرين · "+T12(n.slice(11));if(typeof ticker==="function")ticker()}
function bahrainHour(){try{return +new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Bahrain",hour:"2-digit",hour12:false}).format(new Date())}catch(e){return 12}}
panels(D0);clock();setInterval(clock,30000);
if(!window.THREE){stage.insertAdjacentHTML("beforeend",`<div class="fallback">ما قدرنا نحمّل العرض الثلاثي الأبعاد. <a href="office-2d.html">افتح الخريطة</a>.</div>`);return;}
let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true});}catch(e){stage.insertAdjacentHTML("beforeend",`<div class="fallback">جهازك ما يدعم WebGL. <a href="office-2d.html">افتح الخريطة</a>.</div>`);return;}
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;stage.prepend(renderer.domElement);
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(36,1,0.1,200);
// day / night by Bahrain time
const h=bahrainHour(),night=(h>=19||h<6),dusk=(h>=17&&h<19);
scene.background=new THREE.Color(night?0x0a1020:0x16202e);scene.fog=new THREE.Fog(scene.background,45,90);
// RoomEnvironment (three r128 examples/js, inlined, three.js is self-hosted)
THREE.RoomEnvironment=THREE.RoomEnvironment||function(){const sc=new THREE.Scene(),g=new THREE.BoxGeometry();g.deleteAttribute("uv");
 const rm=new THREE.MeshStandardMaterial({side:THREE.BackSide}),bm=new THREE.MeshStandardMaterial();const L=new THREE.PointLight(0xffffff,5,28,2);L.position.set(0.418,16.199,0.3);sc.add(L);
 const room=new THREE.Mesh(g,rm);room.position.set(-0.757,13.219,0.717);room.scale.set(31.713,28.305,28.591);sc.add(room);
 [[-10.906,2.009,1.846,-0.195,2.328,7.905,4.651],[-5.607,-0.754,-0.758,0.994,1.97,1.534,3.955],[6.167,0.857,7.803,0.561,3.927,6.285,3.687],[-2.017,0.018,6.124,0.333,2.002,4.566,2.064],[2.291,-0.756,-2.621,-0.286,1.546,1.552,1.496],[-2.193,-0.369,-5.547,0.516,3.875,3.487,2.986]].forEach(b=>{const m=new THREE.Mesh(g,bm);m.position.set(b[0],b[1],b[2]);m.rotation.set(0,b[3],0);m.scale.set(b[4],b[5],b[6]);sc.add(m)});
 const al=i=>{const m=new THREE.MeshBasicMaterial();m.color.setScalar(i);return m};
 [[50,-16.116,14.37,8.208,0.1,2.428,2.739],[50,-16.109,18.021,-8.207,0.1,2.425,2.751],[17,14.904,12.198,-1.832,0.15,4.265,6.331],[43,-0.462,8.89,14.52,4.38,5.441,0.088],[20,3.235,11.486,-12.541,2.5,2,0.1],[100,0,20,0,1,0.1,1]].forEach(l=>{const m=new THREE.Mesh(g,al(l[0]));m.position.set(l[1],l[2],l[3]);m.scale.set(l[4],l[5],l[6]);sc.add(m)});
 return sc};
if(THREE.RoomEnvironment){const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new THREE.RoomEnvironment(),0.04).texture}
const hemi=new THREE.HemisphereLight(0xf4f1ea,0x4a4038,night?0.35:0.6);scene.add(hemi);
const sun=new THREE.DirectionalLight(night?0x8fa6e8:dusk?0xffc68a:0xfff4e0,night?0.25:dusk?0.9:1.25);sun.position.set(6,18,-16);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-0.0004;sun.shadow.radius=4;
Object.assign(sun.shadow.camera,{left:-22,right:22,top:18,bottom:-18,near:1,far:60});scene.add(sun);
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:new THREE.Color(c).convertSRGBToLinear(),roughness:.7,metalness:.02},o));
const box=(w,h,d,mat,x,y,z,p=scene,cast=true)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;p.add(m);return m};
const cyl=(rt,rb,h,mat,x,y,z,p=scene,seg=16)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
const tex=(w,h,draw,rep)=>{const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t};
const S=20,HALF=S/2,WHt=4.2,XR=18,FW=HALF+XR,FC=(XR-HALF)/2;
// DW-156 R4: every floor has its own floor tone, wall accent and rooms (code primitives only)
const FLR=window.FLOOR||1;
const TH=({1:{tint:0xffffff,slat:0x5a3e2b,acc:0xffbe28,wall:0xf3f2ef},2:{tint:0xc4b0f2,slat:0x3d2f63,acc:0x8b5cf6,wall:0xf0edf8},3:{tint:0x6a5446,slat:0x2a1d1a,acc:0xe11d48,wall:0xe6e0db},
 4:{tint:0xaab8c6,slat:0x2f4a62,acc:0x0ea5e9,wall:0xf1f5f9},5:{tint:0xb3d4a6,slat:0x2f4a3a,acc:0x10b981,wall:0xf0f4ee},6:{tint:0xf0b080,slat:0x6b3a1f,acc:0xf97316,wall:0xf6efe8}})[FLR]||{tint:0xffffff,slat:0x5a3e2b,acc:0xffbe28,wall:0xf3f2ef};
const FNAME=({1:"سالفة ستوديو",2:"الأنميشن والصوت",3:"الأفلام والمسلسلات",4:"الإدارة والمالية",5:"المحتوى الإسلامي",6:"الفرق المتوازية"})[FLR]||"سالفة ستوديو";
// floor: light oak planks with grain and staggered joints
const ft=tex(1024,1024,(x,w,h)=>{for(let i=0;i<32;i++){const off=(i*173)%512;for(let k=-1;k<2;k++){const tone=176+((i*37+k*11)%26);x.fillStyle=`rgb(${tone},${tone-66},${tone-118})`;x.fillRect(off+k*512,i*32,512,31)}
  for(let g=0;g<14;g++){x.strokeStyle=`rgba(120,80,40,${0.05+((i+g)%5)*0.015})`;x.beginPath();const y=i*32+3+g*2;x.moveTo(0,y);for(let s=0;s<=w;s+=64)x.lineTo(s,y+Math.sin(s*0.02+i+g)*1.2);x.stroke()}
  x.fillStyle="rgba(70,45,25,.55)";x.fillRect(0,i*32+31,w,1);x.fillRect(off,i*32,1.5,31);x.fillRect((off+512)%1024,i*32,1.5,31)}},[4,4]);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(FW,S),new THREE.MeshStandardMaterial({map:ft,color:new THREE.Color(TH.tint).convertSRGBToLinear(),roughness:.45,metalness:0}));floor.rotation.x=-Math.PI/2;floor.position.x=FC;ft.repeat.set(5.6,4);floor.receiveShadow=true;scene.add(floor);
// walls: warm plaster + baseboard; back wall = floor-to-ceiling glass with a Manama skyline outside
const wallM=M(TH.wall,{roughness:.95});
box(0.3,WHt,S,wallM,-HALF-0.15,WHt/2,0,scene,false);box(0.04,0.14,S,M(0xf7f5f0),-HALF+0.02,0.07,0,scene,false);
const sky=tex(2048,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);
  if(night){g.addColorStop(0,"#050b1c");g.addColorStop(1,"#1a2440")}else if(dusk){g.addColorStop(0,"#3c4f86");g.addColorStop(.6,"#f0a36b");g.addColorStop(1,"#f6c58f")}else{g.addColorStop(0,"#8fc0ea");g.addColorStop(1,"#e6f1fa")}
  x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle=night?"rgba(20,40,70,1)":"rgba(70,110,140,.55)";x.fillRect(0,h*0.86,w,h*0.14); // sea
  const T=[[90,60,190],[240,46,300],[330,70,260],[470,40,170],[560,90,360],[700,55,230],[800,44,280],[900,80,330],[1040,50,200],[1150,64,390],[1290,48,250],[1380,72,300],[1520,40,180],[1610,86,350],[1760,52,240],[1880,60,290]];
  T.forEach(([tx,tw,th],i)=>{x.fillStyle=night?"#0d1428":["#7d8fa3","#90a2b5","#6f8296"][i%3];x.fillRect(tx,h*0.86-th,tw,th);
   if(i===4||i===9){x.beginPath();x.moveTo(tx,h*0.86-th);x.lineTo(tx+tw/2,h*0.86-th-70);x.lineTo(tx+tw,h*0.86-th);x.fill()} // twin sail towers
   x.fillStyle=night?"rgba(255,210,120,.85)":"rgba(255,255,255,.18)";for(let fy=h*0.86-th+10;fy<h*0.86-8;fy+=14)for(let fx=tx+5;fx<tx+tw-5;fx+=10)if(!night||((fx*7+fy*3)%5<2))x.fillRect(fx,fy,5,7)})});
const glassBack=new THREE.Mesh(new THREE.PlaneGeometry(FW,WHt),new THREE.MeshBasicMaterial({map:sky}));glassBack.position.set(FC,WHt/2,-HALF-0.2);scene.add(glassBack);
const mull=M(0x2a2f36,{metalness:.6,roughness:.35});for(let i=-HALF;i<=XR+0.1;i+=2.5)box(0.07,WHt,0.1,mull,i,WHt/2,-HALF-0.12,scene,false);box(FW,0.08,0.12,mull,FC,WHt-0.04,-HALF-0.12,scene,false);box(FW,0.1,0.12,mull,FC,0.05,-HALF-0.12,scene,false);
if(!night){const l=new THREE.DirectionalLight(0xfff1dc,0.35);l.position.set(0,6,-25);scene.add(l)}
// dark wood slat feature wall with the studio sign
const slat=M(TH.slat,{roughness:.6});{const am=new THREE.MeshBasicMaterial({color:TH.acc,toneMapped:false});box(0.04,0.12,S,am,-HALF+0.02,WHt-0.35,0,scene,false);box(0.04,0.06,S,am,-HALF+0.02,0.2,0,scene,false);box(FW,0.06,0.04,am,FC,WHt-0.2,-HALF-0.05,scene,false)}for(let z=-8.4;z<=-0.6;z+=0.22)box(0.08,WHt-0.4,0.14,slat,-HALF+0.05,WHt/2,z,scene,false);
const st=tex(1024,256,(x)=>{x.fillStyle="#ffbe28";x.font="900 120px Tajawal, 'IBM Plex Sans Arabic', sans-serif";x.textAlign="center";x.textBaseline="middle";x.direction="rtl";x.fillStyle="#"+TH.acc.toString(16).padStart(6,"0");let fs=120;do{x.font=`900 ${fs}px Tajawal, 'IBM Plex Sans Arabic', sans-serif`;fs-=6}while(x.measureText(FNAME).width>980&&fs>50);x.fillText(FNAME,512,110);x.fillStyle="#e8e2d6";x.font="500 40px 'IBM Plex Sans Arabic', sans-serif";x.fillText(FLR===1?"Salfa Studio":"الدور "+FLR+" · سالفة ستوديو",512,205)});
const sign=new THREE.Mesh(new THREE.PlaneGeometry(6.4,1.6),new THREE.MeshBasicMaterial({map:st,transparent:true,toneMapped:false}));sign.rotation.y=Math.PI/2;sign.position.set(-HALF+0.2,2.6,-4.5);scene.add(sign);
// shelf with real-looking books + plants in concrete pots
const shelf=new THREE.Group();scene.add(shelf);const oak=M(0xb8946a,{roughness:.55});
for(let r=0;r<5;r++)box(0.45,0.04,3.2,oak,-HALF+0.3,0.15+r*0.62,2,shelf);box(0.45,2.65,0.04,oak,-HALF+0.3,1.33,0.4,shelf);box(0.45,2.65,0.04,oak,-HALF+0.3,1.33,3.6,shelf);
const BC=[0x7c2d12,0x1e3a5f,0xd6c7a1,0x2f4f3f,0x3b3b3b,0x8a6d3b,0xe5e1d8];for(let r=0;r<4;r++){let z=0.5;while(z<3.4){const bw=0.06+((r*13+z*31)|0)%5*0.015,bh=0.38+((r+z*7)|0)%4*0.04;box(0.28,bh,bw,M(BC[((r*5+z*17)|0)%7],{roughness:.8}),-HALF+0.3,0.17+r*0.62+bh/2,z+bw/2,shelf);z+=bw+0.008}}
function plant(x,z,s=1){cyl(0.3*s,0.22*s,0.55*s,M(0xc8714a,{roughness:.9}),x,0.275*s,z);const leaf=M([0x4f8a3c,0x3f7a35,0x5e9a46][Math.abs(Math.round(x*7+z*3))%3],{roughness:.75});
 for(let k=0;k<9;k++){const a=k/9*Math.PI*2,m=new THREE.Mesh(new THREE.SphereGeometry(0.22*s,10,8),leaf);m.scale.set(0.5,1.6,0.25);m.position.set(x+Math.cos(a)*0.18*s,(0.95+(k%3)*0.18)*s,z+Math.sin(a)*0.18*s);m.rotation.set(Math.sin(a)*0.5,a,Math.cos(a)*0.5);m.castShadow=true;scene.add(m)}}
plant(HALF-0.8,-HALF+0.8,1.3);plant(-HALF+0.8,HALF-0.6,1.0);plant(HALF-0.8,HALF-0.8,1.2);plant(-HALF+0.8,-1.0,1.2);
// ceiling: suspended linear LED lights over each zone
const ledM=new THREE.MeshStandardMaterial({color:0xffffff,emissive:new THREE.Color(night?0xfff0d8:0xfffaf0),emissiveIntensity:night?1.4:0.8});
// zones -> carpet tiles (muted) + low glass partitions
const W=(g)=>g*1.8-9;
const ZR={research:[0.3,0.6,3.3,4.6],production:[3.5,0.6,6.5,4.6],publish:[6.7,0.6,9.7,4.6],visual:[0.3,5.4,3.3,9.4],growth:[3.5,5.4,6.5,9.4],community:[6.7,5.4,9.7,9.4]};D0.zones.forEach(z=>{if(z.r)ZR[z.id]=z.r});
const cpt=tex(256,256,(x,w,h)=>{x.fillStyle="#808080";x.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=110+Math.random()*60;x.fillStyle=`rgba(${v},${v},${v},.35)`;x.fillRect(Math.random()*w,Math.random()*h,1.5,1.5)}x.strokeStyle="rgba(0,0,0,.12)";x.strokeRect(0,0,w,h)},[6,5]);
const glass=new THREE.MeshStandardMaterial({color:0xdfeef5,transparent:true,opacity:0.14,roughness:0.05,metalness:0.1,depthWrite:false}),frameM=M(0xbfc4ca,{metalness:.7,roughness:.3});
D0.zones.forEach(z=>{const r=ZR[z.id];if(!r)return;const w=(r[2]-r[0])*1.8,d=(r[3]-r[1])*1.8,cx=W((r[0]+r[2])/2),cz=W((r[1]+r[3])/2);
 const rc=new THREE.Color(z.color).lerp(new THREE.Color(0x8a8f96),0.72);const rug=new THREE.Mesh(new THREE.BoxGeometry(w,0.02,d),new THREE.MeshStandardMaterial({color:rc.convertSRGBToLinear(),map:cpt,roughness:1}));rug.position.set(cx,0.012,cz);rug.receiveShadow=true;plant(cx+w/2-0.45,cz-d/2+0.45,0.85);
 box(w,0.025,0.06,M(z.color,{roughness:.6}),cx,0.02,cz-d/2,scene,false); // thin zone colour edge
 const pl=new THREE.PointLight(0xfff2de,night?0.55:0.25,9,2);pl.position.set(cx,WHt-0.9,cz);scene.add(pl);
 const pz=cz+d/2+0.15;const gp=new THREE.Mesh(new THREE.BoxGeometry(w-0.2,1.1,0.03),glass);gp.position.set(cx,0.55+0.4,pz);scene.add(gp);box(w-0.2,0.04,0.05,frameM,cx,1.52,pz,scene,false);
 const zs=tex(512,96,(x)=>{x.fillStyle="rgba(15,20,30,.85)";x.fillRect(0,0,512,96);x.fillStyle=z.color;x.fillRect(0,0,10,96);x.fillStyle="#fff";x.font="700 44px 'IBM Plex Sans Arabic', sans-serif";x.textAlign="center";x.textBaseline="middle";x.direction="rtl";x.fillText(z.name,256,50)});
 const zsm=new THREE.Mesh(new THREE.PlaneGeometry(1.8,0.34),new THREE.MeshBasicMaterial({map:zs,transparent:true}));zsm.position.set(cx,1.3,pz+0.03);scene.add(zsm)});
// screens: UI-like canvas per status
const SCR={};["working","recent","idle","scheduled","blocked"].forEach(s=>{const c={working:"#2f6fdb",recent:"#2b6f86",idle:"#26303d",scheduled:"#b7791f",blocked:"#b91c1c"}[s];
 SCR[s]=tex(256,150,(x,w,h)=>{x.fillStyle="#eef2f7";x.fillRect(0,0,w,h);x.fillStyle=c;x.fillRect(0,0,w,14);x.fillStyle="rgba(20,30,50,.08)";x.fillRect(8,22,60,h-30);
  for(let i=0;i<9;i++){x.fillStyle=i%3?"rgba(60,75,100,.45)":c;x.fillRect(78,24+i*13,40+((i*53)%110),5)}if(s==="working"){x.fillStyle="#ffbe28";x.fillRect(78,h-16,120,6)}})});
// idle = screen dimmed (lock screen), not an empty desk
SCR.dim=tex(256,150,(x,w,h)=>{x.fillStyle="#0d1420";x.fillRect(0,0,w,h);x.fillStyle="rgba(255,190,40,.55)";x.beginPath();x.arc(w/2,h/2-8,13,0,7);x.fill();x.fillStyle="rgba(200,215,235,.28)";x.fillRect(w/2-34,h/2+14,68,4)});
SCR.doc=tex(256,150,(x,w,h)=>{x.fillStyle="#fbfbfa";x.fillRect(0,0,w,h);x.fillStyle="#0c1422";x.fillRect(0,0,w,12);for(let i=0;i<11;i++){x.fillStyle=i===0?"#ffb81c":"rgba(40,50,70,.4)";x.fillRect(w-20-(70+((i*61)%130)),22+i*11,70+((i*61)%130),4)}});
// people: seated, realistic proportions; some in thobe + ghutra (local office), others in shirts
const SK=[0xe8b996,0xd49a73,0xb97a52,0xf0c9a8,0xc98e66],HR=[0x1d1410,0x2e2018,0x111111,0x3d2a1e,0x18110c],SH=[0xf5f5f2,0x8fa9c7,0x2c3e5a,0xd8d2c4,0x5d6b78,0xffffff];
const agents=[],clickables=[];
const deskTop=M(0xc9a57a,{roughness:.45}),metal=M(0xe3e5e8,{metalness:.6,roughness:.35}),dark=M(0x1b1e24,{roughness:.5,metalness:.2}),mesh=M(0x23262d,{roughness:.9});
D0.agents.forEach((a,i)=>{
 const z=D0.zones.find(z=>z.id===a.zone)||{color:"#888"};
 const g=new THREE.Group();g.position.set(W(a.x+0.95),0,W(a.y+0.8));scene.add(g);
 // desk: oak top, white A-frame legs, cable tray
 box(2.0,0.05,0.95,deskTop,0,0.76,0,g);[-0.92,0.92].forEach(px=>{box(0.05,0.74,0.05,dark,px,0.37,-0.38,g);box(0.05,0.74,0.05,dark,px,0.37,0.38,g);box(0.05,0.05,0.8,dark,px,0.03,0,g)});box(1.8,0.05,0.05,dark,0,0.68,-0.4,g);
 // monitor on stand, keyboard, mouse, mug
 [-0.42,0.42].forEach((mx,mi)=>{const mon=new THREE.Group();mon.position.set(mx,0,-0.3);mon.rotation.y=-mx*0.35;g.add(mon);box(0.2,0.015,0.15,dark,0,0.79,0.02,mon);box(0.04,0.3,0.03,dark,0,0.93,0,mon);box(0.74,0.44,0.025,dark,0,1.2,0,mon);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(0.7,0.4),new THREE.MeshBasicMaterial({map:(a.status==="idle"||a.status==="standby")?SCR.dim:mi?SCR.doc:(SCR[a.status]||SCR.idle),toneMapped:false,color:(a.status==="idle"||a.status==="standby")?0x8a8f99:0xffffff}));scr.position.set(0,1.2,0.014);mon.add(scr)});
 box(0.44,0.015,0.14,M(0xe6e6e6),0,0.79,0.1,g);box(0.06,0.02,0.1,M(0xe6e6e6),0.32,0.79,0.12,g);
 cyl(0.04,0.035,0.1,M(i%2?0xffffff:0x2c3e5a),-0.7,0.83,0.05,g,12);if(i%4===0){cyl(0.06,0.05,0.1,M(0x9a958d),0.75,0.83,-0.25,g,10);const lf=new THREE.Mesh(new THREE.SphereGeometry(0.09,8,6),M(0x2e6b3f));lf.position.set(0.75,0.95,-0.25);g.add(lf)}
 // ergonomic chair: 5-star base, gas lift, seat, mesh back
 const chair=new THREE.Group();chair.position.set(0,0,0.72);g.add(chair);for(let k=0;k<5;k++){const a2=k/5*Math.PI*2;const leg=box(0.3,0.03,0.04,dark,Math.cos(a2)*0.15,0.06,Math.sin(a2)*0.15,chair);leg.rotation.y=-a2;cyl(0.03,0.03,0.03,dark,Math.cos(a2)*0.3,0.03,Math.sin(a2)*0.3,chair,8)}
 cyl(0.025,0.025,0.36,metal,0,0.25,0,chair,8);box(0.52,0.07,0.5,mesh,0,0.47,0,chair);box(0.48,0.62,0.04,mesh,0,0.85,0.27,chair).rotation.x=-0.1;
 // person
 const SUIT=[0x1f2633,0x2b3038,0x3b4250,0x252a3a,0x4a4f58,0x2f3b52];const thobe=i%5===0||i%5===3;const shirt=thobe?0xf7f6f2:SUIT[i%SUIT.length];const cloth=M(shirt,{roughness:.85}),skin=M(SK[i%5],{roughness:.6});
 const p=new THREE.Group();p.position.set(0,0.5,0.66);g.add(p);
 cyl(0.13,0.17,0.24,M(thobe?0xf7f6f2:0x2d3440),0,0.04,-0.12,p).rotation.x=Math.PI/2; // lap
 p.scale.setScalar(1.08);const torso=cyl(0.17,0.2,0.56,cloth,0,0.36,0,p,18);torso.scale.z=0.72;
 if(!thobe){box(0.11,0.24,0.012,M(SH[i%SH.length]===0x2c3e5a?0xffffff:SH[i%SH.length],{roughness:.8}),0,0.52,-0.148,p,false);box(0.036,0.2,0.012,M([0x7a1d2b,0x1d3b6b,0xb08a2e,0x2b2b2b][i%4],{roughness:.6}),0,0.49,-0.156,p,false)}
 [-1,1].forEach(sd=>{const sh=new THREE.Mesh(new THREE.SphereGeometry(0.09,12,10),cloth);sh.position.set(sd*0.19,0.58,0);p.add(sh)});
 cyl(0.055,0.06,0.09,skin,0,0.69,0,p,12);
 const head=new THREE.Mesh(new THREE.SphereGeometry(0.115,20,16),skin);head.scale.set(0.92,1.08,1);head.position.y=0.82;head.castShadow=true;p.add(head);
 if(thobe){const gh=new THREE.Mesh(new THREE.SphereGeometry(0.13,20,16,0,Math.PI*2,0,Math.PI*0.62),M(0xffffff,{roughness:.9}));gh.position.y=0.84;p.add(gh);
  box(0.26,0.3,0.03,M(0xffffff,{roughness:.9}),0,0.66,0.12,p);const ag=new THREE.Mesh(new THREE.TorusGeometry(0.105,0.016,8,24),M(0x111111));ag.rotation.x=Math.PI/2;ag.position.y=0.9;p.add(ag)}
 else{const hair=new THREE.Mesh(new THREE.SphereGeometry(0.12,20,16,0,Math.PI*2,0,Math.PI*0.5),M(HR[i%5],{roughness:.9}));hair.position.y=0.85;hair.rotation.x=0.25;p.add(hair)}
 const arm=(sd)=>{const ag2=new THREE.Group();ag2.position.set(sd*0.2,0.56,0);p.add(ag2);const up=cyl(0.045,0.04,0.3,cloth,0,-0.13,-0.03,ag2,10);up.rotation.x=0.25;const fo=cyl(0.038,0.034,0.3,cloth,0,-0.27,-0.2,ag2,10);fo.rotation.x=Math.PI/2.2;const hd=new THREE.Mesh(new THREE.SphereGeometry(0.038,10,8),skin);hd.scale.set(0.9,0.6,1.3);hd.position.set(0,-0.3,-0.38);ag2.add(hd);return ag2};
 const armL=arm(-1),armR=arm(1);
 // status LED on the monitor (replaces the floating ball)
 const bc=new THREE.Mesh(new THREE.SphereGeometry(0.018,8,6),new THREE.MeshBasicMaterial({color:STF(a.status)[1],toneMapped:false}));bc.position.set(0.36,0.98,-0.28);g.add(bc);
 if(a.status==="blocked"){const l=new THREE.PointLight(0xef5350,.5,2.5);l.position.set(0,1.3,0);g.add(l)}
 if(night){const l=new THREE.PointLight(0xa8c6ff,.18,2);l.position.set(0,1.25,0.1);g.add(l)} // monitor glow
 const tg=document.createElement("button");tg.type="button";tg.className="tag3 "+a.status+(a.system?" sys":"");tg.style.setProperty("--z",z.color);tg.innerHTML=`<span class="d" data-css="background:${STF(a.status)[1]}"></span><span class="tx"><span class="nm">${a.system?"⚙️ ":a.head?"★ ":""}${E(a.name)}</span><span class="sn">${E(SHORT(a))}</span>${a.status==="working"&&TASK(a)?`<span class="tk">${E(TASK(a))}</span>`:""}</span>`;tg.title=a.name;tg.setAttribute("aria-label",a.name+": "+a.task);tagsEl.appendChild(tg);
 const rec={a,g,p,armL,armR,head,bc,tg,torso,chair,thobe,shirt,skinC:SK[i%5],hairC:HR[i%5],phase:Math.random()*6,next:4+Math.random()*25,act:null};agents.push(rec);
 g.traverse(o=>{if(o.isMesh)o.userData.rec=rec});clickables.push(g);
 tg.addEventListener("click",()=>select(rec));
});roster();

// coffee corner (real destination for breaks)
const CAFE=new THREE.Vector3(HALF-1.6,0,HALF-3.2);
{box(2.6,0.95,0.7,M(0xf2efe9,{roughness:.4}),CAFE.x+0.3,0.475,CAFE.z+1.6);box(2.64,0.04,0.74,M(0x3a3f47,{roughness:.3,metalness:.3}),CAFE.x+0.3,0.97,CAFE.z+1.6);
 box(0.36,0.46,0.34,dark,CAFE.x-0.4,1.22,CAFE.z+1.6);box(0.2,0.04,0.12,M(0xc0c4ca,{metalness:.7}),CAFE.x-0.4,1.05,CAFE.z+1.45);
 cyl(0.16,0.16,1.0,M(0xe8eef4,{roughness:.3}),CAFE.x+1.3,0.5,CAFE.z+1.6);cyl(0.15,0.15,0.4,new THREE.MeshStandardMaterial({color:0x9fd3ff,transparent:true,opacity:.55,roughness:.1}),CAFE.x+1.3,1.2,CAFE.z+1.6);
 [[0.5],[0.9]].forEach(c=>cyl(0.035,0.03,0.09,M(0xffffff),CAFE.x+c[0],1.04,CAFE.z+1.6,scene,10))}

// server room (back-left corner): glass enclosure, two racks with blinking LEDs, cable tray, cooling unit
const SRV={g:new THREE.Group(),leds:[]};scene.add(SRV.g);SRV.g.position.set(-HALF+0.62,0,6.3);SRV.g.rotation.y=Math.PI/2;
{const g=SRV.g,rackM=M(0x15181d,{metalness:.5,roughness:.35}),face=M(0x0c0e12,{metalness:.3,roughness:.5});
 box(3.9,0.03,1.5,M(0xb9bec5,{roughness:.6,metalness:.2}),0.2,0.015,0.1,g); // raised floor tiles
 [-1.05,-0.35,0.35,1.05].forEach((x,ri)=>{box(0.66,2.3,0.95,rackM,x,1.15,-0.12,g);box(0.6,2.2,0.02,face,x,1.15,0.37,g);
  for(let u=0;u<14;u++){const y=0.2+u*0.148;box(0.56,0.11,0.015,M(u%5===4?0x2a2f36:0x1d2127,{metalness:.4}),x,y,0.385,g);
   for(let l=0;l<3;l++){const c=[0x22e07a,0x22e07a,0x3aa0ff,0xffbe28][(u+l+ri)%4];const m=new THREE.Mesh(new THREE.BoxGeometry(0.03,0.02,0.01),new THREE.MeshBasicMaterial({color:c,toneMapped:false}));m.position.set(x+0.2-l*0.06,y,0.397);g.add(m);SRV.leds.push({m,ph:Math.random()*10,sp:2+Math.random()*9})}}
  box(0.56,0.05,0.015,new THREE.MeshBasicMaterial({color:0xffbe28,toneMapped:false}),x,2.2,0.39,g)});
 box(2.9,0.06,0.25,M(0x3a3f47,{metalness:.5}),0,2.55,-0.12,g); // cable tray
 for(let k=0;k<10;k++)cyl(0.012,0.012,0.3,M([0x3aa0ff,0xffbe28,0x22e07a][k%3]),-1.3+k*0.29,2.38,-0.5,g,6);
 box(0.5,1.8,0.6,M(0xe9ecef,{roughness:.4}),1.75,0.9,-0.05,g);for(let k=0;k<9;k++)box(0.4,0.02,0.01,M(0x9aa0a8),1.75,0.5+k*0.12,0.26,g); // cooling unit
 const gl=new THREE.MeshStandardMaterial({color:0xcfe3f0,transparent:true,opacity:0.15,roughness:0.05,metalness:0.1,depthWrite:false}),fr=M(0x9aa0a8,{metalness:.7,roughness:.3});
 const front=new THREE.Mesh(new THREE.BoxGeometry(4.0,2.8,0.03),gl);front.position.set(0.2,1.4,0.82);g.add(front);
 [-1.8,2.2].forEach(ex=>{const sd=new THREE.Mesh(new THREE.BoxGeometry(0.03,2.8,1.45),gl);sd.position.set(ex,1.4,0.1);g.add(sd);box(0.04,2.8,0.04,fr,ex,1.4,0.82,g,false)});
 box(4.0,0.04,0.04,fr,0.2,2.8,0.82,g,false);box(0.04,2.2,0.02,fr,1.35,1.1,0.84,g,false); // door frame
 const lab=tex(512,110,(x)=>{x.fillStyle="rgba(12,16,24,.92)";x.fillRect(0,0,512,110);x.fillStyle="#22e07a";x.beginPath();x.arc(40,55,13,0,7);x.fill();x.fillStyle="#fff";x.font="700 48px 'IBM Plex Sans Arabic', sans-serif";x.textAlign="center";x.textBaseline="middle";x.direction="rtl";x.fillText("غرفة السيرفر",272,56)});
 const lm=new THREE.Mesh(new THREE.PlaneGeometry(1.5,0.32),new THREE.MeshBasicMaterial({map:lab,transparent:true,toneMapped:false}));lm.position.set(0.2,2.5,0.85);g.add(lm);
 const pl=new THREE.PointLight(0x3aa0ff,0.45,4);pl.position.set(0,1.4,0.6);g.add(pl);SRV.pl=pl;
 const srec={server:true};g.traverse(o=>{if(o.isMesh)o.userData.rec=srec});clickables.push(g);SRV.rec=srec}
const SYS={supabase:null,github:null,vercel:true};
function ping(url){return fetch(url,{mode:"no-cors",cache:"no-store"}).then(()=>true).catch(()=>false)}
function checkSystems(){Promise.all([ping("https://frowdhbazytcmwhrlnmv.supabase.co/functions/v1/salfa-live"),ping("https://raw.githubusercontent.com/mjuma11m-sys/shno-publisher-site/main/robots.txt")]).then(([sb,gh])=>{SYS.supabase=sb;SYS.github=gh;SRV.down=!(sb&&gh);if(document.getElementById("agent").dataset.server)showServer()})}
checkSystems();setInterval(checkSystems,120000);
function showServer(){const el=document.getElementById("agent");el.dataset.server="1";const L=(v)=>v===null?`<span class="hint">· نفحص…</span>`:v?`<b data-css="color:#22c55e">● شغّال</b>`:`<b data-css="color:#ef4444">● ما يرد</b>`;el.innerHTML=`<h3>🖥️ غرفة السيرفر</h3><p data-css="margin:0 0 8px;color:var(--mut)">الأنظمة اللي يشتغل عليها الفريق، وحالتها الحين (فحص من متصفحك كل دقيقتين):</p>
 <ul data-css="margin:0;padding-inline-start:18px;line-height:1.9">
 <li><b>Supabase</b> ${L(SYS.supabase)}: قاعدة البيانات، دوال النشر (الطابور، إنستغرام حياتي)، والجدولة كل 10 دقايق</li>
 <li><b>Vercel</b> ${L(SYS.vercel)}: موقع سالفة ستوديو والاستوديو</li>
 <li><b>GitHub</b> ${L(SYS.github)}: ملفات الفريق والفيديوهات الجاهزة للنشر</li>
 <li><b>Buffer</b> <span class="hint">(حالته بالاستوديو)</span>: النشر على يوتيوب وتيك توك (لين يوافق تيك توك على تطبيقنا)</li></ul>
 <p class="hint" data-css="margin:8px 0 0">لو نظام ما يرد، أضواء الرفوف تصير حمرا.</p>`}

// ===== company wing (x 10..18): meeting room, lounge, reception, printer, wall clock =====
const wood=M(0x8b6a4a,{roughness:.5}),walnut=M(0x5b4130,{roughness:.45}),fabric=(c)=>M(c,{roughness:.95}),chrome=M(0xd5d9de,{metalness:.85,roughness:.25});
function officeChair(x,z,ry,p=scene){const c=new THREE.Group();c.position.set(x,0,z);c.rotation.y=ry;p.add(c);for(let k=0;k<5;k++){const a2=k/5*Math.PI*2;const lg=box(0.28,0.03,0.04,dark,Math.cos(a2)*0.14,0.06,Math.sin(a2)*0.14,c);lg.rotation.y=-a2}
 cyl(0.025,0.025,0.36,chrome,0,0.25,0,c,8);box(0.5,0.07,0.48,fabric(0x2b2f3a),0,0.47,0,c);box(0.46,0.6,0.05,fabric(0x2b2f3a),0,0.84,-0.25,c);return c}
// floor zones of the wing: light grey carpet
{const wc=new THREE.Mesh(new THREE.BoxGeometry(7.4,0.02,19.4),new THREE.MeshStandardMaterial({color:new THREE.Color(0x9da3aa).convertSRGBToLinear(),map:cpt,roughness:1}));wc.position.set(14.1,0.011,0);wc.receiveShadow=true}
// meeting room (glass box, back)
const MR={x:14.1,z:-6.6};
{const g=new THREE.Group();g.position.set(MR.x,0,MR.z);scene.add(g);
 box(4.2,0.06,1.5,walnut,0,0.75,0,g);[-1.6,1.6].forEach(px=>box(0.12,0.72,1.0,chrome,px,0.37,0,g));
 for(let k=0;k<4;k++){officeChair(-1.5+k,1.15,Math.PI,g);officeChair(-1.5+k,-1.15,0,g)}
 const tv=tex(640,360,(x,w,h)=>{x.fillStyle="#0C1422";x.fillRect(0,0,w,h);x.fillStyle="#FFB81C";x.font="900 64px Tajawal,'IBM Plex Sans Arabic',sans-serif";x.textAlign="center";x.direction="rtl";x.fillText("اجتماع الفريق",w/2,120);
  x.fillStyle="#e8edf5";x.font="500 34px 'IBM Plex Sans Arabic',sans-serif";x.fillText("الحلقة الجاية · الطابور · الأرقام",w/2,190);x.fillStyle="#22e07a";x.fillRect(w/2-140,240,280,10);x.fillStyle="#3aa0ff";x.fillRect(w/2-140,270,190,10)});
 box(0.08,1.0,1.75,dark,-2.85,1.6,0,g);const tvs=new THREE.Mesh(new THREE.PlaneGeometry(1.65,0.92),new THREE.MeshBasicMaterial({map:tv,toneMapped:false}));tvs.rotation.y=Math.PI/2;tvs.position.set(-2.8,1.6,0);g.add(tvs);
 box(0.04,1.0,1.9,M(0xffffff,{roughness:.3}),2.95,1.5,0,g);const wb=tex(512,270,(x,w,h)=>{x.fillStyle="#fff";x.fillRect(0,0,w,h);x.strokeStyle="#1e4fd6";x.lineWidth=4;x.font="600 34px 'IBM Plex Sans Arabic',sans-serif";x.fillStyle="#1e4fd6";x.textAlign="right";x.direction="rtl";
  ["• الهوك بأول ثانيتين","• كل رقم بمصدرين","• الغلاف قبل النشر"].forEach((t,i)=>x.fillText(t,w-30,70+i*60));x.strokeStyle="#d62e2e";x.beginPath();x.moveTo(40,230);x.lineTo(200,200);x.stroke()});
 const wbm=new THREE.Mesh(new THREE.PlaneGeometry(1.8,0.95),new THREE.MeshBasicMaterial({map:wb}));wbm.rotation.y=-Math.PI/2;wbm.position.set(2.92,1.5,0);g.add(wbm);
 const pend=new THREE.MeshStandardMaterial({color:0x111111,emissive:new THREE.Color(0xfff2d8),emissiveIntensity:0.9});[-1.2,0,1.2].forEach(px=>{cyl(0.18,0.22,0.16,pend,px,2.55,0,g,16);box(0.01,1.2,0.01,M(0x222222),px,3.2,0,g,false)});
 const ml=new THREE.PointLight(0xfff0d8,night?0.7:0.35,6,2);ml.position.set(0,2.3,0);g.add(ml);
 const gm=new THREE.MeshStandardMaterial({color:0xd8ebf5,transparent:true,opacity:0.13,roughness:0.05,depthWrite:false}),fr=M(0x2a2f36,{metalness:.6,roughness:.3});
 [[0,2.9,6.4,0.03],[-3.2,0,0.03,5.8],[3.2,0,0.03,5.8]].forEach(([px,pz,w,d])=>{const gw=new THREE.Mesh(new THREE.BoxGeometry(w,2.9,d),gm);gw.position.set(px,1.45,pz);g.add(gw);box(Math.max(w,0.05),0.05,Math.max(d,0.05),fr,px,2.9,pz,g,false)});
 box(0.05,2.9,0.05,fr,-3.2,1.45,2.9,g,false);box(0.05,2.9,0.05,fr,3.2,1.45,2.9,g,false);box(0.05,2.2,0.05,fr,1.9,1.1,2.9,g,false);
 const ms=tex(512,96,(x)=>{x.fillStyle="rgba(15,20,30,.9)";x.fillRect(0,0,512,96);x.fillStyle="#fff";x.font="700 44px 'IBM Plex Sans Arabic',sans-serif";x.textAlign="center";x.textBaseline="middle";x.direction="rtl";x.fillText("غرفة الاجتماعات",256,50)});
 const msm=new THREE.Mesh(new THREE.PlaneGeometry(1.7,0.32),new THREE.MeshBasicMaterial({map:ms,transparent:true}));msm.position.set(0,2.55,2.93);g.add(msm)}
if(FLR!==3&&FLR!==4&&FLR!==6){
// lounge: L-sofa, coffee table, rug, floor lamp
{const g=new THREE.Group();g.position.set(14.4,0,0.3);scene.add(g);
 const rug=new THREE.Mesh(new THREE.BoxGeometry(4.4,0.02,3.2),M(0xcfc6b6,{roughness:1}));rug.position.set(0,0.025,0);rug.receiveShadow=true;g.add(rug);
 const sof=fabric(0x4b5563);box(3.2,0.42,0.9,sof,0,0.21,-1.1,g);box(3.2,0.5,0.22,sof,0,0.62,-1.5,g);box(0.9,0.42,2.0,sof,-1.6,0.21,-0.2,g);box(0.22,0.5,2.0,sof,-1.95,0.62,-0.2,g);
 [[-0.8,-1.0],[0.3,-1.0],[-1.55,0.3]].forEach(([px,pz])=>box(0.5,0.3,0.15,fabric(0xd9a441),px,0.6,pz,g));
 box(1.4,0.06,0.8,walnut,0.3,0.42,0.3,g);[[-0.3,0],[0.9,0]].forEach(([px])=>box(0.06,0.4,0.6,dark,px,0.2,0.3,g));box(0.3,0.04,0.22,M(0xf2efe9),0.4,0.47,0.25,g);
 cyl(0.15,0.2,0.04,dark,1.9,0.02,-1.4,g);cyl(0.015,0.015,1.6,dark,1.9,0.82,-1.4,g);cyl(0.22,0.26,0.3,new THREE.MeshStandardMaterial({color:0xf7f1e3,emissive:new THREE.Color(0xffe6b0),emissiveIntensity:0.6}),1.9,1.7,-1.4,g);
 const fl=new THREE.PointLight(0xffe0b0,night?0.6:0.25,4,2);fl.position.set(1.9,1.6,-1.2);g.add(fl);plant(16.9,-1.4,1.1)}
}
// ===== company logo (Salfa Studio): drawn in code, same as assets/icon-512.png =====
function logoTex(sz){return tex(sz,sz,(x,w)=>{const r=w*0.22;x.fillStyle="#1d2540";x.beginPath();x.moveTo(r,0);x.arcTo(w,0,w,w,r);x.arcTo(w,w,0,w,r);x.arcTo(0,w,0,0,r);x.arcTo(0,0,w,0,r);x.fill();
 const cx=w*0.5,cy=w*0.42,R=w*0.27;x.fillStyle="#FFC21C";x.beginPath();x.arc(cx,cy,R,0,Math.PI*2);x.fill();x.beginPath();x.moveTo(cx-R*0.75,cy+R*0.45);x.lineTo(cx-R*0.95,cy+R*1.25);x.lineTo(cx-R*0.15,cy+R*0.92);x.fill();
 x.fillStyle="#1d2540";x.font=`900 ${Math.round(w*0.3)}px Tajawal,'IBM Plex Sans Arabic',sans-serif`;x.textAlign="center";x.textBaseline="middle";x.fillText("؟",cx,cy+w*0.01);
 x.fillStyle="#ffffff";x.font=`800 ${Math.round(w*0.15)}px Tajawal,'IBM Plex Sans Arabic',sans-serif`;x.direction="rtl";x.fillText("سالفة",cx,w*0.86)})}
const LOGO=logoTex(512);
// 1) lit plaque on the slat wall, next to the studio name
{const pl=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.7),new THREE.MeshBasicMaterial({map:LOGO,transparent:true,toneMapped:false}));pl.rotation.y=Math.PI/2;pl.position.set(-HALF+0.22,2.55,-7.6);scene.add(pl);
 box(0.06,1.86,1.86,M(0x0e1220,{metalness:.4,roughness:.3}),-HALF+0.17,2.55,-7.6,scene,false);const gl=new THREE.PointLight(0xffc21c,0.5,3,2);gl.position.set(-HALF+0.9,2.55,-7.6);scene.add(gl)}
if(FLR===1){
// 3) 3D logo: extruded speech bubble on a stand at the entrance (by reception)
{const g=new THREE.Group();g.position.set(11.6,0,6.8);g.rotation.y=0.75;scene.add(g);
 cyl(0.32,0.38,0.08,dark,0,0.04,0,g,24);cyl(0.05,0.05,1.25,chrome,0,0.66,0,g,12);
 const sh=new THREE.Shape();sh.absarc(0,0,0.5,0,Math.PI*2,false);const tail=new THREE.Shape();tail.moveTo(-0.36,-0.24);tail.lineTo(-0.5,-0.66);tail.lineTo(-0.06,-0.46);tail.lineTo(-0.36,-0.24);
 const ex={depth:0.16,bevelEnabled:true,bevelThickness:0.03,bevelSize:0.03,bevelSegments:3,curveSegments:32};const ym=M(0xffc21c,{roughness:.35,metalness:.1});
 [sh,tail].forEach(s2=>{const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s2,ex),ym);m.position.set(0,1.85,-0.08);m.castShadow=true;g.add(m)});
 const q=tex(256,256,(x)=>{x.fillStyle="#1d2540";x.font="900 210px Tajawal,'IBM Plex Sans Arabic',sans-serif";x.textAlign="center";x.textBaseline="middle";x.fillText("؟",128,140)});
 [0.12,-0.12].forEach((z,i)=>{const qm=new THREE.Mesh(new THREE.PlaneGeometry(0.7,0.7),new THREE.MeshBasicMaterial({map:q,transparent:true}));qm.position.set(0,1.86,z+(i?-0.0:0.02));if(i)qm.rotation.y=Math.PI;g.add(qm)});
 const nm=tex(512,128,(x)=>{x.fillStyle="#fff";x.font="800 84px Tajawal,'IBM Plex Sans Arabic',sans-serif";x.textAlign="center";x.textBaseline="middle";x.direction="rtl";x.fillText("سالفة ستوديو",256,64)});
 const nmm=new THREE.Mesh(new THREE.PlaneGeometry(1.1,0.28),new THREE.MeshBasicMaterial({map:nm,transparent:true,toneMapped:false}));nmm.position.set(0,1.15,0.06);g.add(nmm);
 const sl=new THREE.SpotLight(0xffffff,0.8,5,0.5,0.6);sl.position.set(0,3.6,1.2);sl.target.position.set(0,1.8,0);g.add(sl);g.add(sl.target)}
// reception: logo wall (facing the floor) + desk + waiting chairs
{const g=new THREE.Group();g.position.set(14.2,0,6.6);scene.add(g);
 box(5.6,3.2,0.2,walnut,0,1.6,-1.9,g,false);
 const lg=tex(1024,300,(x)=>{x.fillStyle="#FFB81C";x.font="900 150px Tajawal,'IBM Plex Sans Arabic',sans-serif";x.textAlign="center";x.textBaseline="middle";x.direction="rtl";x.fillText("شنو السالفة؟",512,130);x.fillStyle="#efe8db";x.font="500 46px 'IBM Plex Sans Arabic',sans-serif";x.fillText("سالفة ستوديو · المنامة، البحرين",512,245)});
 const lgm=new THREE.Mesh(new THREE.PlaneGeometry(4.4,1.3),new THREE.MeshBasicMaterial({map:lg,transparent:true,toneMapped:false}));lgm.position.set(0,2.2,-1.79);g.add(lgm);const rl=new THREE.Mesh(new THREE.PlaneGeometry(1.0,1.0),new THREE.MeshBasicMaterial({map:LOGO,transparent:true,toneMapped:false}));rl.position.set(0,2.2,-1.79);g.add(rl);lgm.position.x=0.6;rl.position.x=-2.2;
 box(2.8,1.05,0.7,M(0xf4f1ec,{roughness:.35}),0,0.525,-0.4,g);box(2.9,0.05,0.8,walnut,0,1.08,-0.4,g);box(2.8,0.12,0.02,new THREE.MeshBasicMaterial({color:0xffb81c,toneMapped:false}),0,0.2,-0.04,g);
 box(0.5,0.32,0.03,dark,0.6,1.3,-0.6,g);officeChair(0.3,-1.15,0,g);
 [-1.8,-1.0,1.0,1.8].forEach(px=>{box(0.6,0.42,0.6,fabric(0x1f6f6b),px,0.21,1.5,g);box(0.6,0.45,0.12,fabric(0x1f6f6b),px,0.62,1.8,g)});plant(11.4,4.9,1.0);plant(17.1,4.9,1.0)}
} else floorRooms();
// ===== per-floor rooms (DW-156 R4) =====
function roomSign(txt,x,y,z,ry,p=scene){const t=tex(512,96,(c)=>{c.fillStyle="rgba(15,20,30,.9)";c.fillRect(0,0,512,96);c.fillStyle="#"+TH.acc.toString(16).padStart(6,"0");c.fillRect(0,0,10,96);c.fillStyle="#fff";c.font="700 44px 'IBM Plex Sans Arabic',sans-serif";c.textAlign="center";c.textBaseline="middle";c.direction="rtl";c.fillText(txt,256,50)});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(1.8,0.34),new THREE.MeshBasicMaterial({map:t,transparent:true}));m.position.set(x,y,z);m.rotation.y=ry||0;p.add(m);return m}
function glassBox(g,w,d,h){const gm=new THREE.MeshStandardMaterial({color:0xd8ebf5,transparent:true,opacity:0.16,roughness:0.05,depthWrite:false}),fr=M(0x2a2f36,{metalness:.6,roughness:.3});
 [[0,d/2,w,0.03],[0,-d/2,w,0.03],[-w/2,0,0.03,d],[w/2,0,0.03,d]].forEach(([px,pz,ww,dd])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(ww,h,dd),gm);m.position.set(px,h/2,pz);g.add(m)});
 [[-w/2,-d/2],[w/2,-d/2],[-w/2,d/2],[w/2,d/2]].forEach(([px,pz])=>box(0.05,h,0.05,fr,px,h/2,pz,g,false));box(w,0.05,0.05,fr,0,h,d/2,g,false);box(w,0.05,0.05,fr,0,h,-d/2,g,false)}
function screenTex(kind){return tex(512,288,(x,w,h)=>{x.fillStyle="#0c1422";x.fillRect(0,0,w,h);
 if(kind==="timeline"){const C=["#8b5cf6","#22c55e","#f59e0b","#3aa0ff","#ef4444"];for(let r=0;r<5;r++){x.fillStyle="rgba(255,255,255,.06)";x.fillRect(20,40+r*46,w-40,34);let px=24;while(px<w-60){const bw=30+((px*7+r*13)%90);x.fillStyle=C[r];x.globalAlpha=.85;x.fillRect(px,44+r*46,Math.min(bw,w-40-px),26);x.globalAlpha=1;px+=bw+8}}x.fillStyle="#ffbe28";x.fillRect(w*0.62,30,3,h-40)}
 else if(kind==="film"){x.fillStyle="#1d2540";x.fillRect(0,0,w,h);x.fillStyle="#f6c58f";x.fillRect(40,40,w-80,h-80);x.fillStyle="#3c4f86";x.beginPath();x.moveTo(40,h-40);x.lineTo(200,120);x.lineTo(320,200);x.lineTo(w-40,90);x.lineTo(w-40,h-40);x.fill();x.fillStyle="#fff";x.font="700 30px 'IBM Plex Sans Arabic',sans-serif";x.textAlign="center";x.direction="rtl";x.fillText("عرض أول مشهد",w/2,h-12)}
 else{for(let i=0;i<6;i++){x.fillStyle=["#22c55e","#3aa0ff","#f59e0b"][i%3];x.fillRect(40+i*72,h-40-((i*53)%150)-30,48,((i*53)%150)+30)}}})}
function floorRooms(){const acc=new THREE.MeshBasicMaterial({color:TH.acc,toneMapped:false});
 if(FLR===2){ // sound booth + timeline wall + drawing tablets on every desk
  const g=new THREE.Group();g.position.set(14.2,0,6.4);scene.add(g);const foam=tex(256,256,(x,w,h)=>{x.fillStyle="#2b2f3a";x.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?"#353a47":"#23262f";x.fillRect(i*32+2,j*32+2,28,28)}},[3,2]);
  const fm=new THREE.MeshStandardMaterial({map:foam,roughness:1});box(3.6,2.8,0.12,fm,0,1.4,-1.6,g);box(0.12,2.8,3.2,fm,-1.8,1.4,0,g);box(0.12,2.8,3.2,fm,1.8,1.4,0,g);box(3.6,0.1,3.2,M(0x23262f),0,2.85,0,g,false);
  const gw=new THREE.Mesh(new THREE.BoxGeometry(3.6,2.8,0.04),new THREE.MeshStandardMaterial({color:0xd8ebf5,transparent:true,opacity:.18,depthWrite:false}));gw.position.set(0,1.4,1.6);g.add(gw);
  cyl(0.15,0.18,0.03,dark,0,0.02,-0.3,g);cyl(0.012,0.012,1.5,chrome,0,0.77,-0.3,g,8);cyl(0.05,0.05,0.16,dark,0,1.55,-0.3,g,12);box(0.24,0.24,0.01,M(0x111111,{roughness:.9}),0,1.55,-0.15,g);officeChair(0,0.5,Math.PI,g);
  box(0.9,0.06,0.25,acc,0,2.55,1.62,g,false);roomSign("كابينة التسجيل",0,2.25,1.64,0,g);
  const tl=new THREE.Group();tl.position.set(14.4,0,0.3);scene.add(tl);
  [-1.05,1.05].forEach(px=>{box(2.0,1.15,0.06,dark,px,1.75,-1.4,tl);const sc=new THREE.Mesh(new THREE.PlaneGeometry(1.92,1.08),new THREE.MeshBasicMaterial({map:screenTex("timeline"),toneMapped:false}));sc.position.set(px,1.75,-1.36);tl.add(sc)});
  box(0.1,1.2,0.1,dark,0,0.6,-1.45,tl);box(1.2,0.05,0.4,dark,0,0.02,-1.45,tl);box(3.2,0.05,0.9,deskTop,0,0.76,-0.2,tl);[-1.5,1.5].forEach(px=>box(0.06,0.74,0.8,dark,px,0.37,-0.2,tl));
  [-0.8,0.8].forEach(px=>{box(0.5,0.015,0.34,dark,px,0.795,-0.2,tl);officeChair(px,0.55,Math.PI,tl)});roomSign("شاشات التايملاين",0,2.62,-1.36,0,tl);
  agents.forEach(r=>{box(0.36,0.012,0.26,M(0x1b1e24),0.55,0.79,0.15,r.g);cyl(0.006,0.006,0.16,M(0xd8dde4),0.78,0.8,0.15,r.g,6).rotation.z=Math.PI/2})}
 else if(FLR===3){ // screening room + storyboard walls
  const g=new THREE.Group();g.position.set(14.3,0,0.2);scene.add(g);box(5.6,3.0,0.15,M(0x1a1416),0,1.5,-2.2,g);box(0.15,3.0,4.4,M(0x1a1416),-2.8,1.5,0,g);box(0.15,3.0,4.4,M(0x1a1416),2.8,1.5,0,g);
  box(5.6,0.02,4.4,M(0x3b1f26,{roughness:1}),0,0.02,0,g);const sc=new THREE.Mesh(new THREE.PlaneGeometry(4.2,2.0),new THREE.MeshBasicMaterial({map:screenTex("film"),toneMapped:false}));sc.position.set(0,1.75,-2.1);g.add(sc);
  const seat=M(0x9f1239,{roughness:.9});[[0.2,0],[1.4,0.25]].forEach(([dz,dy])=>{box(4.4,dy+0.02,0.9,M(0x2a1d1a),0,dy/2,dz,g);for(let k=0;k<5;k++){const px=-1.8+k*0.9;box(0.7,0.42,0.6,seat,px,dy+0.21,dz,g);box(0.7,0.55,0.12,seat,px,dy+0.6,dz+0.3,g)}});
  const pl=new THREE.PointLight(0xffd7a8,night?0.5:0.3,6,2);pl.position.set(0,2.6,1);g.add(pl);roomSign("غرفة العرض",0,2.75,2.25,0,g);box(5.6,0.08,0.06,acc,0,3.0,2.2,g,false);
  const sb=tex(768,384,(x,w,h)=>{x.fillStyle="#d9c7a4";x.fillRect(0,0,w,h);for(let r=0;r<3;r++)for(let c=0;c<5;c++){const px=20+c*148,py=18+r*122;x.fillStyle="#fffdf6";x.fillRect(px,py,134,104);x.strokeStyle="#2b2b2b";x.lineWidth=2;x.strokeRect(px+8,py+8,118,70);
   x.beginPath();x.moveTo(px+20,py+70);x.lineTo(px+50+((r*c*13)%40),py+30);x.lineTo(px+110,py+64);x.stroke();x.fillStyle="#e11d48";x.beginPath();x.arc(px+12,py+6,5,0,7);x.fill();x.fillStyle="#555";x.fillRect(px+10,py+86,60+((r+c)*9)%50,5)}});
  [[12.6,6.6,0.0],[15.8,6.6,0.0]].forEach(([px,pz])=>{const b=new THREE.Group();b.position.set(px,0,pz);scene.add(b);box(2.9,1.6,0.06,M(0x8b6a4a),0,1.55,0,b);const m=new THREE.Mesh(new THREE.PlaneGeometry(2.8,1.4),new THREE.MeshBasicMaterial({map:sb}));m.position.set(0,1.55,0.035);b.add(m);[-1.3,1.3].forEach(lx=>box(0.06,0.8,0.5,dark,lx,0.4,0,b))});
  roomSign("جدار الستوري بورد",14.2,2.65,6.6,0)}
 else if(FLR===4){ // glass offices (finance + legal) next to the meeting room
  [[12.6,6.4,"مكتب المالية"],[15.8,6.4,"مكتب المحامي"]].forEach(([px,pz,nm])=>{const g=new THREE.Group();g.position.set(px,0,pz);scene.add(g);glassBox(g,2.9,2.8,2.7);
   box(1.6,0.05,0.8,walnut,0,0.75,-0.6,g);[-0.7,0.7].forEach(lx=>box(0.05,0.72,0.7,dark,lx,0.37,-0.6,g));box(0.6,0.36,0.03,dark,0,1.05,-0.85,g);officeChair(0,-0.05,Math.PI,g);officeChair(-0.5,0.7,0,g);officeChair(0.5,0.7,0,g);
   box(0.5,1.6,0.4,M(0xd6d3cd),1.1,0.8,-1.1,g);plant(px-1.1,pz+1.0,0.7);roomSign(nm,0,2.45,1.42,0,g);box(2.9,0.05,0.05,acc,0,2.72,1.4,g,false)});
  // the unique bit: a glass vault with a steel door, ledger shelves and a live ledger wall
  const v=new THREE.Group();v.position.set(14.3,0,0.2);scene.add(v);glassBox(v,5.2,3.6,2.9);box(5.2,0.02,3.6,M(0x1e293b,{roughness:.6,metalness:.3}),0,0.012,0,v);
  const steel=M(0x9aa3ad,{metalness:.9,roughness:.25});box(2.2,2.4,0.3,M(0x4b5563,{metalness:.7,roughness:.35}),-1.2,1.2,-1.65,v);const dr=cyl(0.85,0.85,0.18,steel,-1.2,1.25,-1.45,v,40);dr.rotation.x=Math.PI/2;
  const hub=cyl(0.16,0.16,0.12,M(0xffbe28,{metalness:.8,roughness:.2}),-1.2,1.25,-1.32,v,20);hub.rotation.x=Math.PI/2;for(let k=0;k<3;k++){const sp=box(1.1,0.05,0.05,steel,-1.2,1.25,-1.3,v);sp.rotation.z=k*Math.PI/3}
  for(let r=0;r<4;r++){box(1.9,0.03,0.4,M(0x8b6a4a),1.4,0.3+r*0.55,-1.5,v);for(let c=0;c<11;c++)box(0.13,0.42,0.3,M([0x14532d,0x1e3a5f,0x7c2d12][(r+c)%3],{roughness:.8}),0.6+c*0.16,0.52+r*0.55,-1.5,v)}
  const lw=tex(640,360,(x,w,h)=>{x.fillStyle="#06121f";x.fillRect(0,0,w,h);x.fillStyle="#0ea5e9";x.font="700 30px 'IBM Plex Sans Arabic',sans-serif";x.textAlign="right";x.direction="rtl";x.fillText("دفتر الأستاذ · الشهر",w-24,44);
   x.font="500 22px monospace";x.textAlign="left";x.direction="ltr";for(let i=0;i<9;i++){x.fillStyle=i%2?"#94a3b8":"#e2e8f0";x.fillText(`${String(1200+i*37).padStart(5,"0")}   ${(i*731%9000+1000).toLocaleString("en-US").padStart(7," ")}   ${i%3?"+":"-"}${(i*97%800+50)}`,30,90+i*28)}x.fillStyle="#22c55e";x.fillRect(30,h-30,w*0.55,8)});
  box(0.06,1.3,2.3,dark,2.55,1.55,0,v);const lwm=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.24),new THREE.MeshBasicMaterial({map:lw,toneMapped:false}));lwm.rotation.y=-Math.PI/2;lwm.position.set(2.51,1.55,0);v.add(lwm);
  roomSign("الخزنة ودفتر الأستاذ",0,2.6,1.82,0,v);box(5.2,0.06,0.05,acc,0,2.92,1.8,v,false)}
 else if(FLR===5){ // majlis + library corner
  const g=new THREE.Group();g.position.set(14.2,0,6.4);scene.add(g);const rug=new THREE.Mesh(new THREE.BoxGeometry(5.2,0.02,3.4),M(0x7c2d12,{roughness:1}));rug.position.set(0,0.02,0);g.add(rug);
  box(4.8,0.05,0.12,acc,0,0.035,1.6,g,false);[[0,-1.4,4.6,0.6],[-2.3,0,0.6,2.6],[2.3,0,0.6,2.6]].forEach(([px,pz,w,d])=>{box(w,0.22,d,fabric(0x1f6f6b),px,0.13,pz,g);box(w===0.6?0.16:w,0.42,w===0.6?d:0.16,fabric(0xd9a441),px+(w===0.6?(px<0?-0.25:0.25):0),0.4,pz+(w===0.6?0:-0.25),g)});
  box(1.0,0.3,0.6,walnut,0,0.17,0.2,g);cyl(0.05,0.07,0.2,M(0xc9a227,{metalness:.6}),0,0.42,0.2,g,10);
  box(5.0,2.6,0.35,walnut,0,1.3,-2.0,g);for(let r=0;r<4;r++)for(let c=0;c<18;c++)box(0.16,0.42,0.22,M([0x14532d,0x7c2d12,0x1e3a5f,0x8a6d3b][(r+c)%4],{roughness:.8}),-2.2+c*0.26,0.35+r*0.6,-1.85,g);roomSign("المجلس والمكتبة",0,2.85,-1.8,0,g)}
 else if(FLR===6){ // pod tables for the parallel teams
  {const g=new THREE.Group();g.position.set(14.2,0,0.2);scene.add(g);box(5.6,0.02,4.0,M(0x111827,{roughness:.8}),0,0.012,0,g);box(5.6,3.0,0.15,M(0x1f2937),0,1.5,-2.0,g);box(0.15,3.0,4.0,M(0x1f2937),-2.8,1.5,0,g);box(0.15,3.0,4.0,M(0x1f2937),2.8,1.5,0,g);
  const K=["timeline","bars","timeline","bars","film","bars"];for(let r=0;r<2;r++)for(let c=0;c<3;c++){box(1.66,0.98,0.05,dark,-1.75+c*1.75,1.15+r*1.05,-1.9,g);const m=new THREE.Mesh(new THREE.PlaneGeometry(1.58,0.9),new THREE.MeshBasicMaterial({map:screenTex(K[r*3+c]),toneMapped:false}));m.position.set(-1.75+c*1.75,1.15+r*1.05,-1.86);g.add(m)}
  box(3.4,0.05,1.1,walnut,0,0.75,0.5,g);[-1.5,1.5].forEach(lx=>box(0.08,0.72,0.9,dark,lx,0.37,0.5,g));for(let c=0;c<4;c++){officeChair(-1.2+c*0.8,1.3,Math.PI,g);box(0.34,0.01,0.24,M(0xe6e6e6),-1.2+c*0.8,0.785,0.75,g)}
  const wl=new THREE.PointLight(0x7dd3fc,night?0.6:0.35,6,2);wl.position.set(0,2.2,-0.8);g.add(wl);roomSign("غرفة العمليات · شاشات الفرق",0,2.75,2.05,0,g);box(5.6,0.08,0.06,acc,0,3.0,2.0,g,false)}
  [[12.4,6.6],[15.9,6.6]].forEach(([px,pz],k)=>{const g=new THREE.Group();g.position.set(px,0,pz);scene.add(g);cyl(0.95,0.95,0.05,deskTop,0,0.75,0,g,32);cyl(0.08,0.25,0.72,dark,0,0.36,0,g,12);
   const ring=new THREE.Mesh(new THREE.TorusGeometry(0.95,0.025,6,40),acc);ring.rotation.x=Math.PI/2;ring.position.y=0.78;g.add(ring);
   for(let c=0;c<4;c++){const a=c/4*Math.PI*2+0.4;officeChair(Math.sin(a)*1.3,Math.cos(a)*1.3,a+Math.PI,g);box(0.34,0.01,0.24,M(0xe6e6e6),Math.sin(a)*0.6,0.785,Math.cos(a)*0.6,g)}
   box(0.6,0.36,0.03,dark,0,1.05,0,g);roomSign("طاولة "+["البحث","المونتاج"][k],0,1.55,0,0,g).scale.setScalar(0.6)})}}

// printer station
const PRN=new THREE.Vector3(11.4,0,3.2);
{box(0.8,0.75,0.6,M(0xe7e9ec,{roughness:.4}),PRN.x,0.375,PRN.z);box(0.7,0.18,0.55,M(0xd2d6db),PRN.x,0.84,PRN.z);box(0.5,0.03,0.3,M(0xffffff),PRN.x,0.95,PRN.z+0.1);box(0.12,0.02,0.06,new THREE.MeshBasicMaterial({color:0x22e07a,toneMapped:false}),PRN.x+0.25,0.94,PRN.z-0.2)}
// wall clock on the slat wall (real Bahrain time)
const clockC=document.createElement("canvas");clockC.width=clockC.height=256;const clockT=new THREE.CanvasTexture(clockC);clockT.encoding=THREE.sRGBEncoding;
function drawClock(){const x=clockC.getContext("2d");let hh=12,mm=0;try{const p=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Bahrain",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date()).split(":");hh=+p[0];mm=+p[1]}catch(e){}
 x.clearRect(0,0,256,256);x.fillStyle="#fbfaf7";x.beginPath();x.arc(128,128,120,0,7);x.fill();x.lineWidth=10;x.strokeStyle="#1b1e24";x.stroke();x.fillStyle="#1b1e24";
 for(let i=0;i<12;i++){const a=i/12*Math.PI*2;x.fillRect(128+Math.sin(a)*96-3,128-Math.cos(a)*96-3,6,6)}
 const ha=((hh%12)+mm/60)/12*Math.PI*2,ma=mm/60*Math.PI*2;x.lineCap="round";x.lineWidth=9;x.beginPath();x.moveTo(128,128);x.lineTo(128+Math.sin(ha)*55,128-Math.cos(ha)*55);x.stroke();x.lineWidth=5;x.beginPath();x.moveTo(128,128);x.lineTo(128+Math.sin(ma)*85,128-Math.cos(ma)*85);x.stroke();
 x.fillStyle="#d62e2e";x.beginPath();x.arc(128,128,7,0,7);x.fill();clockT.needsUpdate=true}
drawClock();setInterval(drawClock,30000);
{const ck=new THREE.Mesh(new THREE.CircleGeometry(0.42,40),new THREE.MeshBasicMaterial({map:clockT,transparent:true}));ck.rotation.y=Math.PI/2;ck.position.set(-HALF+0.2,3.55,-4.5);scene.add(ck)}
// desk privacy panels + small desk details
agents.forEach((r,i)=>{const g=r.g;box(1.9,0.42,0.03,fabric(0x8d939a),0,1.0,-0.47,g);box(1.9,0.02,0.04,chrome,0,1.22,-0.47,g);
 if(i%3===0){const hp=new THREE.Mesh(new THREE.TorusGeometry(0.09,0.018,8,20,Math.PI),dark);hp.position.set(-0.45,0.8,0.25);hp.rotation.x=-Math.PI/2;g.add(hp)}
 if(i%2===1){box(0.21,0.005,0.29,M(0xffffff,{roughness:.9}),0.55,0.79,0.12,g).rotation.y=0.2}
 if(i%5===2){box(0.08,0.015,0.16,dark,-0.35,0.79,0.2,g)}});
// standing / walking person (same clothes as the seated one)
function standing(rec){const G=new THREE.Group();const cloth=M(rec.shirt,{roughness:.85}),skin=M(rec.skinC,{roughness:.6}),pants=M(rec.thobe?0xf7f6f2:0x2d3440,{roughness:.8});
 const legs=[];[-1,1].forEach(sd=>{const lg=new THREE.Group();lg.position.set(sd*0.09,0.82,0);G.add(lg);cyl(0.06,0.05,0.8,rec.thobe?cloth:pants,0,-0.4,0,lg,10);box(0.1,0.06,0.22,M(0x2b2118),0,-0.8,0.05,lg);legs.push(lg)});
 if(rec.thobe){const robe=cyl(0.18,0.27,1.05,cloth,0,0.62,0,G,18);robe.scale.z=0.75}
 const tor=cyl(0.17,0.2,0.56,cloth,0,1.12,0,G,18);tor.scale.z=0.72;cyl(0.055,0.06,0.09,skin,0,1.45,0,G,12);
 const hd=new THREE.Mesh(new THREE.SphereGeometry(0.115,18,14),skin);hd.scale.set(0.92,1.08,1);hd.position.y=1.58;hd.castShadow=true;G.add(hd);
 if(rec.thobe){const gh=new THREE.Mesh(new THREE.SphereGeometry(0.13,18,14,0,Math.PI*2,0,Math.PI*0.62),M(0xffffff,{roughness:.9}));gh.position.y=1.6;G.add(gh);box(0.26,0.32,0.03,M(0xffffff,{roughness:.9}),0,1.42,0.12,G);const ag=new THREE.Mesh(new THREE.TorusGeometry(0.105,0.016,8,24),M(0x111111));ag.rotation.x=Math.PI/2;ag.position.y=1.66;G.add(ag)}
 else{const hr=new THREE.Mesh(new THREE.SphereGeometry(0.12,18,14,0,Math.PI*2,0,Math.PI*0.5),M(rec.hairC,{roughness:.9}));hr.position.y=1.61;hr.rotation.x=0.25;G.add(hr)}
 const arms=[];[-1,1].forEach(sd=>{const ag2=new THREE.Group();ag2.position.set(sd*0.21,1.36,0);G.add(ag2);cyl(0.045,0.038,0.62,rec.thobe?cloth:cloth,0,-0.31,0,ag2,10);arms.push(ag2)});
 const cup=cyl(0.035,0.03,0.09,M(0xffffff),0.21,0.98,0.12,G,10);cup.visible=false;
 G.userData={legs,arms,cup,hd};G.traverse(o=>{if(o.isMesh)o.userData.rec=rec});scene.add(G);G.visible=false;return G}
agents.forEach(r=>{r.st=standing(r);clickables.push(r.st)});
// reduced motion: everyone stays seated, nobody walks
const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
function deskWorld(r,dz){return new THREE.Vector3(r.g.position.x+0.9,0,r.g.position.z+dz)}
// behaviour (DW-156): idle = seated at the desk with the screen dimmed; breaks are rare (< 15 % of the floor away at once)
// and go to fixed slots (coffee 4, printer 1, meeting room 8 seats for heads only), so nobody piles up at one spot
const SLOT={cafe:[-0.75,-0.2,0.35,0.9].map(dx=>({p:new THREE.Vector3(CAFE.x+dx,0,CAFE.z+0.9),r:null})),
 print:[{p:new THREE.Vector3(PRN.x-0.6,0,PRN.z),r:null}],
 meet:[-1.5,-0.5,0.5,1.5].flatMap(dx=>[1.15,-1.15].map(dz=>({p:new THREE.Vector3(MR.x+dx,0,MR.z+dz),r:null})))};
const MAXAWAY=Math.max(1,Math.floor(D0.agents.length*0.12));
function away(){return agents.filter(r=>r.act&&r.act.k==="coffee").length}
function grab(kind,r){const f=SLOT[kind].filter(s=>!s.r);if(!f.length)return null;const s=f[Math.floor(Math.random()*f.length)];s.r=r;return s}
function plan(r,t){const s=r.a.status,R=Math.random();let brk=0;
 if(s==="working"){r.act=R<0.55?{k:"type",d:6+Math.random()*8}:R<0.75?{k:"mouse",d:3+Math.random()*4}:R<0.87?{k:"look",d:2.5+Math.random()*2,dir:Math.random()<.5?-1:1}:{k:"stretch",d:3};brk=0.05}
 else if(s==="blocked"){r.act=R<0.6?{k:"headhands",d:4+Math.random()*3}:{k:"look",d:3,dir:1}}
 else if(s==="scheduled"||s==="recent"){r.act=R<0.55?{k:"read",d:6+Math.random()*5}:R<0.8?{k:"swivel",d:4}:{k:"lean",d:6};brk=0.06}
 else{r.act=R<0.5?{k:"lean",d:8+Math.random()*8}:R<0.8?{k:"read",d:6+Math.random()*6}:{k:"swivel",d:5};brk=0.05}   // ready = seated, screen dim
 let nm=false;try{nm=!!(LBL&&LBL.has(r))}catch(e){} // a named person stays at the desk so the label layout holds on every device
 if(r.a.system||nm||Math.random()>=brk||away()>=MAXAWAY){r.act.t0=t;return}
 const kind=r.a.head&&Math.random()<0.4?"meet":Math.random()<0.25?"print":"cafe";const slot=grab(kind,r);if(!slot){r.act.t0=t;return}
 r.act={k:"coffee",dest:kind==="cafe"?null:kind,slot,t0:t};const a=deskWorld(r,0.95),b=slot.p;
 const len=a.distanceTo(b);r.act.path=[a,b];r.act.walk=len/1.15;r.act.d=r.act.walk*2+(kind==="meet"?14+Math.random()*10:5+Math.random()*5)}
function seated(r,on){r.p.visible=on;r.st.visible=!on}
function animPerson(r,t){if(RM)return;if(!r.act||t-r.act.t0>r.act.d){if(r.act&&r.act.k==="coffee"){seated(r,true);r.st.userData.cup.visible=false;if(r.act.slot)r.act.slot.r=null}plan(r,t)}
 const A=r.act,lt=t-A.t0,k=Math.min(1,lt/0.6),out=Math.min(1,Math.max(0,(A.d-lt)/0.6)),blend=Math.min(k,out);
 // breathing + base pose
 r.torso.scale.y=1+Math.sin(t*1.6+r.phase)*0.012;r.p.rotation.set(0,0,0);r.armL.rotation.set(0,0,0);r.armR.rotation.set(0,0,0);r.head.rotation.set(0,0,0);r.chair.rotation.y=0;
 if(A.k==="type"){const burst=Math.sin(t*0.9+r.phase)>-0.3?1:0;r.armL.rotation.x=Math.sin(t*17+r.phase)*0.07*burst;r.armR.rotation.x=Math.sin(t*15.3+r.phase+1)*0.07*burst;r.head.rotation.x=0.08;r.head.rotation.y=Math.sin(t*0.5+r.phase)*0.05}
 else if(A.k==="mouse"){r.armR.rotation.z=-0.15*blend;r.armR.rotation.y=Math.sin(t*2.2)*0.08;r.head.rotation.y=Math.sin(t*0.7)*0.08}
 else if(A.k==="look"){r.head.rotation.y=A.dir*0.7*blend;r.p.rotation.y=A.dir*0.2*blend}
 else if(A.k==="stretch"){const u=Math.sin(Math.min(1,lt/A.d)*Math.PI);r.armL.rotation.x=-2.6*u;r.armR.rotation.x=-2.6*u;r.armL.rotation.z=0.3*u;r.armR.rotation.z=-0.3*u;r.p.rotation.x=0.18*u;r.head.rotation.x=-0.3*u}
 else if(A.k==="headhands"){r.armL.rotation.x=-2.0*blend;r.armR.rotation.x=-2.0*blend;r.armL.rotation.z=0.5*blend;r.armR.rotation.z=-0.5*blend;r.head.rotation.x=0.35*blend}
 else if(A.k==="read"){r.head.rotation.x=0.18;r.p.rotation.x=-0.06*blend;r.armR.rotation.z=-0.1*blend}
 else if(A.k==="lean"){r.p.rotation.x=0.22*blend;r.head.rotation.x=-0.1*blend;r.armL.rotation.x=-0.5*blend;r.armR.rotation.x=-0.5*blend}
 else if(A.k==="swivel"){const sw=Math.sin(lt*0.9)*0.35*blend;r.chair.rotation.y=sw;r.p.rotation.y=sw}
 else if(A.k==="coffee"){const W2=A.walk,P=A.path,st=r.st,ud=st.userData;let pos,face,moving=true;
  if(lt<W2){const u=ease(lt/W2);pos=P[0].clone().lerp(P[1],u);face=P[1]}
  else if(lt<A.d-W2){pos=P[1];face=A.dest==="meet"?new THREE.Vector3(MR.x,0,MR.z):A.dest==="print"?new THREE.Vector3(PRN.x,0,PRN.z):new THREE.Vector3(P[1].x,0,P[1].z+1.5);moving=false;ud.cup.visible=!A.dest}
  else{const u=ease(Math.min(1,(lt-(A.d-W2))/W2));pos=P[1].clone().lerp(P[0],u);face=P[0];ud.cup.visible=!A.dest}
  seated(r,false);st.position.copy(pos);st.lookAt(face.x,0,face.z);
  const sw=moving?Math.sin(lt*7.5):0;ud.legs[0].rotation.x=sw*0.45;ud.legs[1].rotation.x=-sw*0.45;ud.arms[0].rotation.x=-sw*0.35;ud.arms[1].rotation.x=moving?sw*0.35:(A.dest?-0.3:-1.1);st.position.y=moving?Math.abs(Math.sin(lt*7.5))*0.025:0;ud.hd.rotation.y=moving?0:Math.sin(lt*0.6)*0.3}}
// walker (كلود كروم carries videos between production and publish): thobe + ghutra, walking
const chromeRec=agents.find(r=>r.a.id==="chrome");
const walker=new THREE.Group();scene.add(walker);
{const wc=M(0xf7f6f2,{roughness:.85});const b=cyl(0.17,0.24,1.1,wc,0,0.75,0,walker,18);b.scale.z=0.75;
 cyl(0.05,0.055,0.08,M(0xd49a73),0,1.36,0,walker,10);const hd=new THREE.Mesh(new THREE.SphereGeometry(0.115,16,12),M(0xd49a73));hd.position.y=1.5;walker.add(hd);
 const gh=new THREE.Mesh(new THREE.SphereGeometry(0.13,16,12,0,Math.PI*2,0,Math.PI*0.62),M(0xffffff));gh.position.y=1.52;walker.add(gh);
 const ag=new THREE.Mesh(new THREE.TorusGeometry(0.105,0.016,8,24),M(0x111111));ag.rotation.x=Math.PI/2;ag.position.y=1.58;walker.add(ag);
 [[-.08],[.08]].forEach(l=>box(0.09,0.22,0.12,M(0x3b2a1e),l[0],0.11,0,walker));
 const pkg=box(0.36,0.24,0.26,M(0xc9a57a),0,0.95,0.28,walker);box(0.37,0.03,0.27,M(0xffbe28),0,1.0,0.28,walker);}
const pathPts=[[W(6.2),W(4.6)],[W(4.9),W(5.0)],[W(6.4),W(5.6)],[W(8.4),W(5.6)],[W(8.4),W(4.6)]].map(p=>new THREE.Vector3(p[0],0,p[1]));
const curve=new THREE.CatmullRomCurve3(pathPts,true);
// camera control (orbit lite)
let theta=Math.PI/4,phi=0.9,rad=29,target=new THREE.Vector3(3.5,0.5,0.5),auto=!RM,dragging=false,lx=0,ly=0,tour=false,tourT=0;
function placeCam(){cam.position.set(target.x+rad*Math.sin(phi)*Math.sin(theta),target.y+rad*Math.cos(phi),target.z+rad*Math.sin(phi)*Math.cos(theta));cam.lookAt(target)}
const cv=renderer.domElement;const pts=new Map();
cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);dragging=true;auto=false;tour=false;lx=e.clientX;ly=e.clientY;down=[e.clientX,e.clientY]});
let down=null,pinch=0;
cv.addEventListener("pointermove",e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
 if(pts.size===2){const [a,b]=[...pts.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)rad=Math.min(64,Math.max(14,rad*pinch/d));pinch=d;return}
 if(!dragging)return;theta-=(e.clientX-lx)*0.006;phi=Math.min(1.3,Math.max(0.45,phi-(e.clientY-ly)*0.005));lx=e.clientX;ly=e.clientY});
cv.addEventListener("pointerup",e=>{pts.delete(e.pointerId);pinch=0;dragging=false;if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<5)pick(e)});
cv.addEventListener("wheel",e=>{e.preventDefault();rad=Math.min(64,Math.max(14,rad*(1+Math.sign(e.deltaY)*0.08)))},{passive:false});
const ray=new THREE.Raycaster(),mv=new THREE.Vector2();
function pick(e){const r=cv.getBoundingClientRect();mv.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mv,cam);const hit=ray.intersectObjects(clickables,true)[0];if(hit&&hit.object.userData.rec){if(hit.object.userData.rec.server){showServer();target.set(SRV.g.position.x+1,0.9,SRV.g.position.z);rad=Math.min(rad,16);auto=false;selected=null;agents.forEach(r=>r.tg.classList.remove("sel"))}else select(hit.object.userData.rec)}}
let selected=null;
function roster(){const D=window.OFFICE,R=document.getElementById("roster");if(!R||!agents.length)return;
 R.innerHTML='<h3 data-css="margin:0;font-size:1rem">كل الموظفين حسب المكتب</h3>'+D.zones.map(z=>`<div><h4><i data-css="background:${E(z.color)}"></i>${E(z.name)}</h4><div class="rw">${D.agents.filter(a=>a.zone===z.id).map(a=>`<button type="button" data-id="${E(a.id)}">${a.system?"⚙️ ":a.head?"★ ":""}${E(a.name)}</button>`).join("")}</div></div>`).join("");
 R.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{const rec=agents.find(r=>r.a.id===b.dataset.id);if(!rec)return;R.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"));select(rec);document.getElementById("agent").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"nearest"})}))}
function select(rec){delete document.getElementById("agent").dataset.server;selected=rec;agents.forEach(r=>r.tg.classList.toggle("sel",r===rec));show(rec.a,window.OFFICE);target.set(rec.g.position.x,0.8,rec.g.position.z);rad=Math.min(rad,22);auto=false}
{const nb=document.getElementById("names");nb.setAttribute("aria-pressed","true");nb.addEventListener("click",()=>{const on=stage.classList.toggle("notags");nb.setAttribute("aria-pressed",on?"false":"true")})}
document.getElementById("tour").addEventListener("click",()=>{tour=true;auto=false;tourT=0});
// toasts from real feed (no invented events)
var ticker=function(){const it=feedList(window.OFFICE)[0];if(!it)return;const key=it.t+it.text,ago=AGO(it.t);const txt=(window.OFFICE.feedGlobal?"🏢 آخر حدث بالمبنى · ":"🆕 ")+DM(it.t)+" "+T12(it.t.slice(11))+(ago?" ("+ago+")":"")+" · "+it.text;
 const f=toastEl.firstChild;if(f&&f.dataset.k===key){if(f.textContent!==txt)f.textContent=txt;return}const d=document.createElement("div");d.dataset.k=key;d.textContent=txt;toastEl.prepend(d);while(toastEl.children.length>1)toastEl.lastChild.remove()};
ticker();
// phone view: zoom until the room fills the frame top to bottom, keeping the floor's own room (cinema, vault, war room...) inside.
// Also used (as a virtual phone camera) to pick the same 5 names on phone and desk.
function phoneFit(asp){const vc=new THREE.PerspectiveCamera(36,asp,0.1,200),ph=0.62,th=Math.PI/4,tg=new THREE.Vector3(FC,0.5,0);let rd=60;
 const P=(x,y,z)=>new THREE.Vector3(x,y,z),room=[P(-HALF,0,-HALF),P(XR,0,-HALF),P(-HALF,0,HALF),P(XR,0,HALF),P(-HALF,WHt,-HALF),P(XR,WHt,-HALF),P(-HALF,WHt,HALF)],FP=({2:[14.2,6.4],3:[14.3,0.2],4:[14.3,0.2],5:[14.2,6.4],6:[14.2,0.2]})[FLR],feat=FP?[[-3,-2.3],[3,-2.3],[-3,2.3],[3,2.3]].map(([dx,dz])=>P(FP[0]+dx,0,FP[1]+dz)):[];
 const put=()=>{vc.position.set(tg.x+rd*Math.sin(ph)*Math.sin(th),tg.y+rd*Math.cos(ph),tg.z+rd*Math.sin(ph)*Math.cos(th));vc.lookAt(tg);vc.updateMatrixWorld()};
 const nd=a=>{put();const v=a.map(p=>p.clone().project(vc));return {x0:Math.min(...v.map(q=>q.x)),x1:Math.max(...v.map(q=>q.x)),y0:Math.min(...v.map(q=>q.y)),y1:Math.max(...v.map(q=>q.y))}};
 const WHOLE=FLR===6,DK=(typeof agents!=="undefined"?agents:[]).filter(r=>r.g&&!r.a.system).map(r=>P(r.g.position.x,1.75,r.g.position.z+0.6)); // every desk stays inside the frame (22 px+ from the edge), so tall phones can label the same people // teams floor: line the room's left corner up with the frame's left edge, so the left wall shows and nothing hugs the edge
 for(let k=0;k<14;k++){const n=nd(room),fe=WHOLE?null:feat.length?nd(feat):null;let sc=(n.y1-n.y0)/1.96;if(fe)sc=Math.max(sc,(fe.x1-fe.x0)/1.8,Math.max(Math.abs(fe.x0),Math.abs(fe.x1))/0.94*0.98);if(DK.length){const nk=nd(DK);sc=Math.max(sc,Math.max(Math.abs(nk.x0),Math.abs(nk.x1))/0.8)}rd*=Math.max(.6,Math.min(1.6,sc));
  const n2=nd(room),fw=new THREE.Vector3().subVectors(tg,vc.position).setY(0).normalize(),rt=new THREE.Vector3(-fw.z,0,fw.x),h=rd*Math.tan(18*Math.PI/180);
  tg.addScaledVector(fw,(n2.y1+n2.y0)/2*h*1.4);if(fe)tg.addScaledVector(rt,(fe.x1+fe.x0)/2*h*asp*0.5);else if(WHOLE){const n3=nd(room);tg.addScaledVector(rt,(n3.x0+0.95)*h*asp*0.5)}}
 put();return {tg,rd,vc}}
// one label layout, used on screen and in the virtual phone that picks the names:
// first label wins; a later one is nudged with a short leader (never over a label or another leader, never from the frame edge,
// label centre below the wall line, the first 14 px of a leader = the pin itself); no spot = it stays a pin
const SEGHIT=(x1,y1,x2,y2,q)=>{const Ln=Math.hypot(x2-x1,y2-y1)||1;for(let d=14;d<Ln;d+=3){const u=d/Ln,X=x1+(x2-x1)*u,Y=y1+(y2-y1)*u;if(X>q.l&&X<q.r&&Y>q.t&&Y<q.b)return true}return false},HITB=(a,q)=>a.l<q.r&&q.l<a.r&&a.t<q.b&&q.t<a.b;
// hard rules for leaders: both ends stay clear of every other label (the pin stays visible), and no two leaders cross
const NEAR=(x,y,q)=>x>q.l-3&&x<q.r+3&&y>q.t-3&&y<q.b+3,XSEG=(x1,y1,x2,y2,L)=>{const d=(ax,ay,bx,by,cx,cy)=>(cx-ax)*(by-ay)-(cy-ay)*(bx-ax);return d(x1,y1,x2,y2,L[0],L[1])*d(x1,y1,x2,y2,L[2],L[3])<0&&d(L[0],L[1],L[2],L[3],x1,y1)*d(L[0],L[1],L[2],L[3],x2,y2)<0};
function LAYOUT(items,W,H,hud,wallY){const placed=[],leads=[],pos=new Map();items.forEach(({r,p,w,x0,y,h=26})=>{if(p>0&&(y<-10||y>H+20))return;
  for(const [dx,dy] of NUDGE(w)){const x=Math.min(Math.max(x0+dx,w/2+12),W-w/2-12),yy=Math.min(Math.max(y+dy,hud+30),H-12),bx={l:x-w/2-3,r:x+w/2+3,t:yy-h,b:yy+2};
   if(p>0&&bx.t+h/2<Math.max(wallY(bx.l),wallY(bx.r),wallY(x)))continue;
   const ex=Math.min(Math.max(x0,bx.l+8),bx.r-8),ey=Math.min(Math.max(y,bx.t+2),bx.b-2),ins=x0>bx.l&&x0<bx.r&&y>bx.t&&y<bx.b,ll=ins?0:Math.hypot(ex-x0,ey-y),lg=ll>8; // leader ends at the nearest edge of its label, never runs inside it // anchor under its own label = no leader
   if(lg&&(ll>LMAX||x0<22||x0>W-22))continue;
   if(p===0||(!placed.some(q=>HITB(bx,q))&&!(lg&&placed.some(q=>SEGHIT(x0,y,ex,ey,q)||NEAR(x0,y,q)||NEAR(ex,ey,q)))&&!leads.some(Ld=>SEGHIT(Ld[0],Ld[1],Ld[2],Ld[3],bx)||NEAR(Ld[0],Ld[1],bx)||NEAR(Ld[2],Ld[3],bx)||(lg&&XSEG(x0,y,ex,ey,Ld))))){placed.push(bx);pos.set(r,{x,yy});if(lg)leads.push([x0,y,ex,ey,ll]);return}}});return {placed,leads,pos}}
// ★ comes from a fallback font that varies by load: TW counts it as a fixed 14 px so every device picks the same names
const TW=(()=>{let c=null;return t=>{try{c=c||document.createElement("canvas").getContext("2d");c.font="700 11.2px Tajawal, sans-serif";const st=/★/.test(t);return Math.ceil(c.measureText(t.replace(/\s*★/g,"")).width)+34+(st?14:0)}catch(e){return t.length*7+40}}})();
function pickNames(){const rk=r=>r.a.status==="working"?0:r.a.head?1:2,LIVE=r=>r.a.status==="working"||r.a.status==="recent";
 const L=agents.filter(r=>!r.a.system&&LIVE(r)).sort((a,b)=>rk(a)-rk(b)||((b.a.last||"")>(a.a.last||"")?1:(b.a.last||"")<(a.a.last||"")?-1:0)||agents.indexOf(a)-agents.indexOf(b));
 // two phone screens (canvas = 60vh: a short and a tall phone); a name counts only if both can label it
 const V=[[348,398],[348,506]].map(([W,H])=>{const {vc}=phoneFit(W/H),pw=(x,y,z)=>{const v=new THREE.Vector3(x,y,z).project(vc);return [(v.x+1)/2*W,(1-v.y)/2*H]},WA=pw(-HALF,WHt,HALF),WB=pw(-HALF,WHt,-HALF),WC=pw(XR,WHt,-HALF),sg=(P,Q,x)=>P[1]+(Q[1]-P[1])*(x-P[0])/((Q[0]-P[0])||1),wy=x=>Math.max(-1e9,...[[WA,WB],[WB,WC]].filter(([P,Q])=>(x-P[0])*(x-Q[0])<=0).map(([P,Q])=>sg(P,Q,x)));
  const sp=r=>{const v=new THREE.Vector3(r.g.position.x,1.75,r.g.position.z+0.6).project(vc),x=(v.x+1)/2*W,y=(1-v.y)/2*H,tk=r.a.status==="working"&&TASK(r.a),w=Math.max(TW(SHORT(r.a)),tk?Math.min(166,Math.round((TW(tk)-34)*0.89)+34):0)+4,h=tk?40:26;return {x,y,w,h,ok:Math.abs(v.x)<0.84&&v.y>-0.9&&v.y<0.85,fit:y-13>=Math.max(wy(x-w/2),wy(x+w/2),wy(x))+4}}; // desk seat: the same names whoever is up for coffee
  return {W,H,wy,sp,sim:[]}});
 if(window.__d)window.__d.V=V;
 const out=[],pr=r=>r.a.status==="working"?1:r.a.head?2:3;
 const tryAdd=r=>{const T=V.map(v=>{const p=v.sp(r),tr=v.sim.concat([{r,p:pr(r),w:p.w,h:p.h,x0:p.x,y:p.y}]).sort((a,b)=>a.p-b.p);tr.W=v.W;tr.H=v.H;tr.wy=v.wy;return tr});
  if(T.every(fitsV)){out.push(r);V.forEach((v,k)=>v.sim=T[k].slice())}};
 const fitsV=tr=>{for(const m of [null,...tr]){const o=m?[m,...tr.filter(q=>q!==m)]:tr.slice();if(LAYOUT(o,tr.W,tr.H,26,tr.wy).pos.size===tr.length)return true}return false};
 for(const r of L){if(out.length>=LBLN)break;if(V.every(v=>{const p=v.sp(r);return p.ok&&p.fit}))tryAdd(r)} // only names every phone layout can really label
 for(const r of L){if(out.length>=LBLN)break;if(!out.includes(r)&&V.every(v=>v.sp(r).ok))tryAdd(r)} // fewer than 5 fit = fewer names, on every device
 const dk=out.slice();for(const r of L){if(dk.length>=LBLN)break;if(!dk.includes(r))dk.push(r)} // desk has room: the same list, topped up to 5 in the same order
 return {ph:new Set(out),dk:new Set(dk)}}
var PHR=window.PHR||1.15;function resize(){const w=stage.clientWidth,h=renderer.domElement.clientHeight||stage.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(!selected){rad=cam.aspect<1?Math.min(72,37/Math.max(.55,cam.aspect)):29;if(cam.aspect<1)phi=0.62;if(cam.aspect<1){const f=phoneFit(cam.aspect);theta=Math.PI/4;target.copy(f.tg);rad=f.rd} else if(agents.length){ // desk: centre on the desks actually on this floor so nobody sits outside the frame
  const bb=new THREE.Box3().setFromPoints(agents.map(r=>r.g.position)),c=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3());
  target.set(c.x,0.5,c.z);rad=Math.max(29,Math.min(44,Math.hypot(sz.x,sz.z)*0.95))}}}
window.addEventListener("resize",resize);resize();
const v=new THREE.Vector3();const clk=new THREE.Clock();
// name tags: when more than 8 sit within 60 px of one tag they collapse to a dot (name on hover/focus/selection);
// otherwise overlapping tags are nudged up so names never sit on top of each other
let tagN=0,HUDH=70;const PHONE=matchMedia("(max-width:600px)").matches;{const h=stage.querySelector(".hud"),m=()=>{HUDH=h&&getComputedStyle(h).position==="absolute"?Math.max(70,h.offsetHeight+4):26};m();if(h&&window.ResizeObserver)new ResizeObserver(m).observe(h)}function placeTags(){tagN++;const W=stage.clientWidth,L=agents.filter(r=>r.vz<1);
 // who gets a name: the same 5 on phone and desk: working first, then heads, then whoever delivered last
 const sig=agents.map(r=>r.a.status+(r.a.last||"")+(r.a.head?1:0)).join("|"); // re-pick as soon as the data changes, so a slow desk and a fast phone never pick from different data
 if(!LBL||sig!==LBLSIG||tagN%120===1){LBLSIG=sig;const pk=pickNames();LBL=PHONE?pk.ph:pk.dk;LBLS=pk.ph;LBL.forEach(r=>{if(r.act&&r.act.k==="coffee")r.act.t0=-1e9})} // a named person who was up for coffee goes back to the desk
 const pri=r=>r.tg.classList.contains("sel")?0:!LBL.has(r)?9:(LBLS.has(r)?0:3)+(r.a.status==="working"?1:r.a.head?2:3),H=renderer.domElement.clientHeight;
 // the room's wall line (top edge of the back walls): no label goes above it
 const pj=(x,y,z)=>{PV.set(x,y,z).project(cam);return [(PV.x+1)/2*W,(1-PV.y)/2*H]},WA=pj(-HALF,WHt,HALF),WB=pj(-HALF,WHt,-HALF),WC=pj(XR,WHt,-HALF),sg=(P,Q,x)=>P[1]+(Q[1]-P[1])*(x-P[0])/((Q[0]-P[0])||1);
 const wallY=x=>{const ys=[];if((x-WA[0])*(x-WB[0])<=0)ys.push(sg(WA,WB,x));if((x-WB[0])*(x-WC[0])<=0)ys.push(sg(WB,WC,x));return ys.length?Math.max(...ys):-1e9};
 const LO=[...LBL],cand=L.filter(r=>pri(r)<9).sort((a,b)=>pri(a)-pri(b)||LO.indexOf(a)-LO.indexOf(b)); // same order as the phone check in pickNames
 cand.forEach(r=>{if(!r.w||tagN%30===1||pri(r)===0){const tg=r.tg,was=tg.classList.contains("min");tg.classList.remove("min");r.w=tg.offsetWidth||90;r.h=(tg.offsetHeight||22)+4;if(was)tg.classList.add("min")}});
 if(window.__d){window.__d.wy=wallY;window.__d.WH=[W,H]}
 const attempt=order=>LAYOUT(order.map(r=>({r,p:pri(r),w:r.w,h:r.h||26,x0:r.sx,y:r.sy})),W,H,HUDH,wallY);
 let best=attempt(cand);
 if(best.pos.size<cand.length)for(const m of cand){const t=attempt([m,...cand.filter(r=>r!==m)]);if(t.pos.size>best.pos.size)best=t;if(best.pos.size===cand.length)break} // crowded corner: retry with the left-out name first
 const {placed,leads,pos}=best,dots=[];
 L.forEach(r=>{const tg=r.tg,q=pos.get(r);if(q){tg.classList.remove("min");tg.style.left=q.x+"px";tg.style.top=q.yy+"px";tg.style.opacity=1;tg.style.pointerEvents="";tg.style.zIndex=2000-pri(r)*100;return}
  tg.classList.add("min");const y=r.sy;if(y-14<HUDH&&pri(r)>0){tg.style.opacity=0;tg.style.pointerEvents="none";return}
  dots.push({r,x:Math.min(Math.max(r.sx,10),W-10),y})});
 // dots: on phones, pins within 40 px merge into one «+N» pin (tap = zoom there)
 let ci=0;const CL=[];
 {const CR=PHONE?40:80; // desk: pins within 80 px fold into one «+N» so the floor reads calm
dots.sort((a,b)=>a.y-b.y).forEach(d=>{const c=CL.find(c=>Math.hypot(c.x-d.x,c.y-d.y)<CR);if(c){c.m.push(d);c.x=(c.x*(c.m.length-1)+d.x)/c.m.length;c.y=(c.y*(c.m.length-1)+d.y)/c.m.length}else CL.push({x:d.x,y:d.y,m:[d]})})}
 if(PHONE)for(;;){const mu=CL.filter(c=>c.m.length>1);if(mu.length<=4)break;let bi=-1,bj=-1,bd=1e9;for(let i=0;i<CL.length;i++)for(let j=i+1;j<CL.length;j++){if(CL[i].m.length<2&&CL[j].m.length<2)continue;const d=Math.hypot(CL[i].x-CL[j].x,CL[i].y-CL[j].y);if(d<bd){bd=d;bi=i;bj=j}}if(bi<0)break;
  const m=CL[bi].m.concat(CL[bj].m);CL.splice(bj,1);CL[bi]={x:m.reduce((s,d)=>s+d.x,0)/m.length,y:m.reduce((s,d)=>s+d.y,0)/m.length,m}} // phone: at most 4 «+N», nearest groups merge
 // a pin or «+N» that would sit under a name label is hidden (the label already marks that spot)
 const under=(x,y,hw)=>{const b={l:x-hw-3,r:x+hw+3,t:y-27,b:y+3};return placed.some(q=>b.l<q.r&&q.l<b.r&&b.t<q.b&&q.t<b.b)||leads.some(Ld=>SEGHIT(Ld[0],Ld[1],Ld[2],Ld[3],b))||chips.some(q=>b.l<q.r&&q.l<b.r&&b.t<q.b&&q.t<b.b)};const chips=[];
 CL.forEach(c=>{const hw=c.m.length>1?16:9;let mv=null;for(const [dx,dy] of [[0,0],[0,-24],[0,24],[22,0],[-22,0],[22,-22],[-22,-22],[22,22],[-22,22],[0,-44],[0,44]]){const X=Math.min(Math.max(c.x+dx,hw+6),W-hw-6),Y=c.y+dy;if(!under(X,Y,hw)){mv=[X,Y];break}}
  if(!mv){c.m.forEach(d=>{d.r.tg.style.opacity=0;d.r.tg.style.pointerEvents="none"});return}c.x=mv[0];c.y=mv[1];chips.push({l:c.x-hw-3,r:c.x+hw+3,t:c.y-27,b:c.y+3});
  if(c.m.length===1){const d=c.m[0],tg=d.r.tg;tg.style.left=c.x+"px";tg.style.top=c.y+"px";tg.style.opacity=1;tg.style.pointerEvents="";tg.style.zIndex=500;return}
  c.m.forEach(d=>{d.r.tg.style.opacity=0;d.r.tg.style.pointerEvents="none"});
  let el=CLU[ci];if(!el){el=document.createElement("button");el.type="button";el.className="clu";el.addEventListener("click",e=>{e.stopPropagation();const m=el._m||[];if(m.length)popNames(m,el)});tagsEl.appendChild(el);CLU.push(el)}
  ci++;el._m=c.m.map(d=>d.r);el.textContent="+"+c.m.length;el.setAttribute("aria-label",c.m.length+" موظفين هنا، اضغط تشوف أسماءهم");el.style.left=c.x+"px";el.style.top=c.y+"px";el.style.display="";});
 for(;ci<CLU.length;ci++)CLU[ci].style.display="none";
 leads.forEach((L,i)=>{let el=LEAD[i];if(!el){el=document.createElement("i");el.className="lead";el.setAttribute("aria-hidden","true");tagsEl.appendChild(el);LEAD.push(el)}
  el.style.cssText=`display:block;left:${L[0]}px;top:${L[1]}px;width:${L[4]}px;transform:rotate(${Math.atan2(L[3]-L[1],L[2]-L[0])}rad)`});
 for(let i=leads.length;i<LEAD.length;i++)LEAD[i].style.display="none";
 agents.forEach(r=>{if(!(r.vz<1)){r.tg.style.opacity=0;r.tg.style.pointerEvents="none"}})}
{const rf=()=>{agents.forEach(r=>r.w=0);try{LBL=null}catch(e){}};try{document.fonts.addEventListener("loadingdone",rf);document.fonts.ready.then(rf)}catch(e){}} // fonts in: re-measure and re-pick the names (desk can be slow to reach the 120-frame re-pick)
// tapping a «+N» chip lists who is there; each name opens that person (same as the 2D phone map)
function popNames(m,el,ttl){let p=stage.querySelector(".cpop");if(!p){p=document.createElement("div");p.className="cpop";p.hidden=true;stage.appendChild(p);document.addEventListener("click",ev=>{if(!p.hidden&&!p.contains(ev.target))p.hidden=true})}
 const E=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),col=r=>(ST[r.a.status]||ST.idle)[1];
 p.innerHTML=`<button type="button" class="x" aria-label="سكّر">×</button><b>${E(ttl||m.length+" موظفين هنا")}</b><div class="pls">${m.map((r,i)=>`<button type="button" class="pl" data-i="${i}"><i data-css="background:${col(r)}"></i>${E((r.a.head?"★ ":"")+r.a.name)}${r.a.status==="working"&&TASK(r.a)?`<small data-css="display:block;color:#cbd5e1;font-weight:400">${E(TASK(r.a))}</small>`:""}</button>`).join("")}</div>`;p.hidden=false;
 const sr=stage.getBoundingClientRect(),er=el.getBoundingClientRect();p.style.left=Math.max(12,Math.min(er.left-sr.left+er.width/2-p.offsetWidth/2,sr.width-p.offsetWidth-12))+"px";const top=er.bottom-sr.top+6;p.style.top=Math.max(6,top+p.offsetHeight>sr.height-6?er.top-sr.top-p.offsetHeight-6:top)+"px";
 p.querySelector(".x").onclick=ev=>{ev.stopPropagation();p.hidden=true};p.querySelectorAll(".pl").forEach(b=>b.onclick=ev=>{ev.stopPropagation();p.hidden=true;select(m[+b.dataset.i])})}
// the header count («N يشتغلون الحين») opens the list of who is working, so every one of them is reachable
{const w=document.getElementById("working"),ch=w&&w.parentNode;if(ch){ch.setAttribute("role","button");ch.tabIndex=0;ch.style.cursor="pointer";const go=e=>{e.stopPropagation();const m=agents.filter(r=>!r.a.system&&r.a.status==="working");if(m.length)popNames(m,ch,m.length+" يشتغلون الحين")};ch.addEventListener("click",go);ch.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go(e)}})}}
if(location.hash==="#dbg"){window.__ag=agents;window.__d={pnN:()=>{const W=348,H=398,{vc}=phoneFit(W/H);return [vc.position.toArray().map(v=>+v.toFixed(3)),FLR,FC]},pick:()=>{const k=pickNames();return [[...k.ph].map(r=>r.a.name),[...k.dk].map(r=>r.a.name)]},hud:()=>HUDH,TW:t=>TW(t),SHORT:a=>SHORT(a),LBL:()=>LBL}}let LBL=null,LBLS=null,LBLSIG="";const CLU=[],LEAD=[],PV=new THREE.Vector3();function TASK(a){let t=String(a.task||"").replace(/\s*\([^)]*\)\s*$/,"").replace(/جولة\s*\d+\s*·\s*/g,"").replace(/\s*·\s*\d{4}-\d{2}-\d{2}/g,"").trim();if(!t)return "";return t.length>30?t.slice(0,29).trim()+"…":t}
function SHORT(a){const n=a.name.replace(/^(رئيس فريق|رئيس قسم|مشرف وحدة|رئيس)\s+/,"");return (a.system?"⚙️ ":"")+n+(a.head?" ★":"")}
const LBLN=5,LMAX=PHONE?120:120,NUDGE=w=>{const c=[];[0,-30,30,-42,42,-56,56,70,-84,84,98,112,126,140,168,196,224].forEach(dy=>[0,w/2+14,-w/2-14,w*0.65,-w*0.65,w*0.9,-w*0.9,w*1.15,-w*1.15,w*1.4,-w*1.4,w*1.9,-w*1.9].forEach(dx=>c.push([dx,dy])));return c.sort((p,q)=>Math.hypot(p[0]*0.6,p[1])-Math.hypot(q[0]*0.6,q[1]))};
function frame(){const t=clk.getElapsedTime();
 if(auto)theta=Math.PI/4; // still camera: labels stay put (drag to turn)
 if(tour){const st=RM?0.004:0.0035;tourT+=st;const r=agents[Math.floor(tourT)%agents.length];const goal=new THREE.Vector3(r.g.position.x,0.8,r.g.position.z);
  if(RM){target.copy(goal);rad=20}else{target.lerp(goal,0.04);rad+=(20-rad)*0.03;theta+=0.003}
  if(Math.floor(tourT)!==Math.floor(tourT-st))select(r),tour=true}
 placeCam();
 SRV.leds.forEach(l=>{if(SRV.down!==SRV._d){l.m.material=SRV.down?(SRV.red||(SRV.red=new THREE.MeshBasicMaterial({color:0xff3b3b,toneMapped:false}))):(l.m.userData.m0||l.m.material)}if(!l.m.userData.m0&&!SRV.down)l.m.userData.m0=l.m.material;if(!RM)l.m.visible=SRV.down?true:Math.sin(t*l.sp+l.ph)>-0.6});if(SRV.pl){SRV.pl.color.set(SRV.down?0xff2020:0x3aa0ff);SRV.pl.intensity=SRV.down?1.2+0.6*Math.sin(t*4):0.45}SRV._d=SRV.down;
 agents.forEach(r=>{animPerson(r,t);if(!RM)r.bc.scale.setScalar(1+0.35*Math.max(0,Math.sin(t*3+r.phase)));
  (r.st&&r.st.visible?v.set(r.st.position.x,2.0,r.st.position.z):v.set(r.g.position.x,1.75,r.g.position.z+0.6)).project(cam);r.sx=(v.x+1)/2*stage.clientWidth;r.sy=(1-v.y)/2*renderer.domElement.clientHeight;r.vz=v.z});
 placeTags();
 if(chromeRec&&chromeRec.a.status==="working"&&!RM){const u=(t*0.04)%1;const p=curve.getPointAt(u),q=curve.getPointAt((u+0.01)%1);walker.position.copy(p);walker.lookAt(q.x,0,q.z);walker.position.y=Math.abs(Math.sin(t*8))*0.03;walker.visible=true}else walker.visible=false;
 renderer.render(scene,cam);if(!document.hidden)requestAnimationFrame(frame);else paused=true}
let paused=false;document.addEventListener("visibilitychange",()=>{if(!document.hidden&&paused){paused=false;requestAnimationFrame(frame)}});
frame();

/* 🔋 Real work + token ledger (data/tokens.json, from shno-ops/tokens.py) */
function tokPanel(T){const el=document.getElementById("tok");if(!el||!T)return;window.TOK=T;
 const f=n=>n>=1e6?(n/1e6).toFixed(1)+"M":n>=1e3?Math.round(n/1e3)+"K":String(n),nm=id=>{if(id==="coordinator")return"المنسّق";if(id==="other")return"وكلاء عامّين";return (window.TOKN||{})[id]||id};
 const row=(l,p)=>`<div class="tk-row"><span>${E(l)}</span><span class="tk-bar"><i data-css="width:${Math.min(100,p)}%"></i></span><b>${E(p)}%</b></div>`;
 const g=T.gate||{counts:{}},c=g.counts||{},last=(T.by_day||[]).slice(-7),wk=last.reduce((a,d)=>a+d.share,0).toFixed(0);
 el.innerHTML=`<h3>🔋 الشغل الفعلي والتوكنز <span class="pill">${E(T.days)} يوم</span></h3>
 <p data-css="margin:0 0 6px"><b>${f(T.total.tokens)}</b> توكن جديد · ${f(T.total.cache_read)} من الذاكرة · <b>${E(T.total.agent_runs)}</b> تشغيل وكيل · آخر 7 أيام = ${wk}% من الصرف</p>
 <h4 data-css="margin:10px 0 2px;font-size:.9rem">بوابة 9/10 (الفيديوهات اللي دخلت الفحص)</h4>
 <div class="tk-gate"><span>✅ عدّى ${E(c.pass||0)}</span><span>📝 تحت 9 ${E(c.low||0)}</span><span>⏳ ينتظر تقييم ${E(c.wait||0)}</span><span>❌ فشل الفحص الآلي ${E(c.fail||0)}</span></div>
 <h4 data-css="margin:10px 0 2px;font-size:.9rem">مين يصرف (حصة من التكلفة)</h4>${(T.by_staff||[]).slice(0,6).map(r=>row(nm(r.id),r.share)).join("")}
 <h4 data-css="margin:10px 0 2px;font-size:.9rem">أثقل الشغلات</h4>${(T.top_runs||[]).slice(0,4).map(r=>row(r.desc||nm(r.staff),r.share)).join("")}
 <p class="tk-note">${E(T.scope)} الحصة = وزن التكلفة (الكتابة ×5، القراءة من الذاكرة ×0.1). تحديث ${E(T.updated)}.</p>`;el.hidden=false}
function tokFor(id){const T=window.TOK;if(!T)return"";const r=(T.by_staff||[]).find(x=>x.id===id);return r?`<p data-css="margin:8px 0 0;color:var(--mut);font-size:.88rem">🔋 آخر ${E(T.days)} يوم: ${E(r.req)} طلب · ${(r.tokens/1e6).toFixed(1)}M توكن · ${E(r.share)}% من الصرف</p>`:`<p data-css="margin:8px 0 0;color:var(--mut);font-size:.88rem">🔋 ما صرف توكنز بآخر ${E(T.days)} يوم</p>`}
Promise.all([fetch("data/tokens.json",{cache:"no-store"}).then(r=>r.ok?r.json():null),fetch("data/office.json").then(r=>r.ok?r.json():null).catch(()=>null)]).then(([T,O])=>{window.TOKN={};((O&&O.agents)||[]).forEach(a=>window.TOKN[a.id]=a.name);tokPanel(T)}).catch(()=>{});
fetch("data/office.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(d=>{if(d){window.OFFICE=FLOORF(d);panels(window.OFFICE)}}).catch(()=>{});
})();
