window.FLOOR=+document.body.dataset.floor;
(function(){var F=window.FLOOR||1;window.FLOORF=function(d){d=JSON.parse(JSON.stringify(d));d.zones=d.zones.filter(function(z){return (z.floor||1)===F});d.agents=d.agents.filter(function(a){return (a.floor||1)===F});if(F!==1)d.standby=[];return d};window.OFFICE=window.FLOORF(window.OFFICE)})();
(function(){var F=window.FLOOR||1,f0=window.FLOORF;document.addEventListener("DOMContentLoaded",function(){var e=document.getElementById("fshort");if(e)e.textContent=({1:"1 · المكتب",2:"2 · الأنميشن والصوت",3:"3 · الأفلام",4:"4 · الإدارة",5:"5 · الإسلامي",6:"6 · الفرق"})[F]||("الدور "+F)});window.FLOORF=function(d){var all=(d.feed||[]).slice().sort(function(a,b){return a.t<b.t?1:a.t>b.t?-1:0});d=f0(d);var ids={};d.agents.forEach(function(a){ids[a.id]=1});
 var mine=all.filter(function(x){return x.ids?x.ids.some(function(i){return ids[i]}):F===1});var lim=new Date(new Date((d.updated||"").replace(" ","T")+"+03:00").getTime()-48*3600e3).toISOString().slice(0,10);
 var fresh=mine.filter(function(x){return x.t.slice(0,10)>=lim});d.feed=fresh.length?mine:all.slice(0,6);d.feedGlobal=!fresh.length;return d};window.OFFICE=window.FLOORF(window.OFFICE)})();
(function(){
const ST={working:["يشتغل الحين","#4cc38a"],recent:["سلّم آخر 48 ساعة","#7dd3fc"],idle:["جاهز","#a9b6cc"],scheduled:["مجدول","#ffbe28"],blocked:["موقف","#ef5350"],standby:["بالانتظار","#a9b6cc"]};
const STF=s=>ST[s]||ST.idle;
const EW=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const DM=t=>t?EW(t.slice(8,10)+"/"+t.slice(5,7)):"";
// one clock source for the chip, the ticker and every "قبل" (Bahrain time, 12-hour Arabic)
const BNOW=()=>{try{const p=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Bahrain",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(new Date()),g=t=>(p.find(x=>x.type===t)||{}).value;return `${g("year")}-${g("month")}-${g("day")} ${g("hour")==="24"?"00":g("hour")}:${g("minute")}`}catch(e){return ""}};
const T12=t=>{const m=/(\d{1,2}):(\d{2})/.exec(t||"");if(!m)return t||"";let h=+m[1];const ap=h<12?"ص":"م";h=h%12||12;return h+":"+m[2]+" "+ap};
const MINS=(a,b)=>Math.round((Date.parse((a||"").replace(" ","T")+":00")-Date.parse((b||"").replace(" ","T")+":00"))/6e4);
const AGO=t=>{const n=MINS(BNOW(),t);if(!(n>=0))return "";if(n<1)return "الحين";if(n<60)return "قبل "+n+" د";if(n<1440)return "قبل "+Math.round(n/60)+" س";const d=Math.round(n/1440);return "قبل "+d+(d>2&&d<11?" أيام":" يوم")};
const LT=t=>t?DM(t)+" · "+T12(t.slice(11)):"";
function legend1(){const el=document.getElementById("legend1");if(el)el.innerHTML=[["working","يشتغل"],["recent","سلّم مؤخراً"],["idle","جاهز"]].map(([k,l])=>`<span><i data-css="background:${ST[k][1]}"></i>${l}</span>`).join("")}

const FULLW=false;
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
const HAIR=["#2b1d16","#3d2a1e","#1a1a1a","#5a3b28","#20160f"],SKIN=["#f1c9a5","#e0ac84","#c68b5e","#f3d2b3","#d69d74"];
const TW=128,TH=64,OX=700,OY=300,N=10,WH=170;
const iso=(x,y,z=0)=>[OX+(x-y)*TW/2,OY+(x+y)*TH/2-z];
const P=a=>a.map(p=>p.map(v=>Math.round(v*10)/10).join(",")).join(" ");
const svg=document.getElementById("iso"),NS="http://www.w3.org/2000/svg";
const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);(p||svg).appendChild(e);return e};
const mix=(h,f)=>{const n=parseInt(h.slice(1),16);const c=v=>Math.max(0,Math.min(255,Math.round(v*f)));return`rgb(${c(n>>16)},${c(n>>8&255)},${c(n&255)})`};
// iso box: x,y footprint w,d at height z0..z0+h
function box(g,x,y,w,d,z0,h,top,left,right){
 el("polygon",{points:P([iso(x,y+d,z0),iso(x+w,y+d,z0),iso(x+w,y+d,z0+h),iso(x,y+d,z0+h)]),fill:left},g);
 el("polygon",{points:P([iso(x+w,y,z0),iso(x+w,y+d,z0),iso(x+w,y+d,z0+h),iso(x+w,y,z0+h)]),fill:right},g);
 el("polygon",{points:P([iso(x,y,z0+h),iso(x+w,y,z0+h),iso(x+w,y+d,z0+h),iso(x,y+d,z0+h)]),fill:top},g);
}
function defs(){const d=el("defs",{});
 d.innerHTML=`<pattern id="wood" width="64" height="32" patternUnits="userSpaceOnUse" patternTransform="skewX(-63.4) scale(1,1)"><rect width="64" height="32" fill="#d9c09a"/><rect y="0" width="64" height="15" fill="#dcc4a0"/><rect y="15" width="64" height="1" fill="#a98a62"/><rect x="30" width="1.2" height="15" fill="#a98a62"/><rect x="10" y="16" width="1.2" height="16" fill="#a98a62"/><rect y="6" width="64" height=".6" fill="#c9ad85" opacity=".6"/><rect y="24" width="64" height=".6" fill="#c9ad85" opacity=".6"/></pattern>
 <linearGradient id="win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc0ea"/><stop offset="1" stop-color="#e6f1fa"/></linearGradient>
 <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
 <filter id="lift" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".25"/></filter>`;}
function room(D){
 // walls
 el("polygon",{points:P([iso(0,0),iso(N,0),iso(N,0,WH),iso(0,0,WH)]),fill:"url(#win)"});
 [[0.3,70],[0.9,110],[1.5,85],[2.2,130],[2.9,95],[3.6,150],[4.4,105],[5.1,125],[5.9,90],[6.6,140],[7.4,100],[8.2,120],[9.0,80]].forEach(([tx,th],k)=>el("polygon",{points:P([iso(tx,0,0),iso(tx+0.45,0,0),iso(tx+0.45,0,th),iso(tx,0,th)]),fill:["#7d8fa3","#90a2b5","#6f8296"][k%3],opacity:.85}));
 for(let i=0;i<=N;i+=1.4){el("line",{x1:iso(i,0)[0],y1:iso(i,0)[1],x2:iso(i,0,WH)[0],y2:iso(i,0,WH)[1],stroke:"#2a2f36","stroke-width":3})}
 el("polygon",{points:P([iso(0,0),iso(0,N),iso(0,N,WH),iso(0,0,WH)]),fill:"#d8d2c8"});
 el("polygon",{points:P([iso(0,0,WH),iso(N,0,WH),iso(N,0,WH+10),iso(0,0,WH+10)]),fill:"#cfc8bd"});
 el("polygon",{points:P([iso(0,0,WH),iso(0,N,WH),iso(0,N,WH+10),iso(0,0,WH+10)]),fill:"#c4bcb0"});
 // windows on back-right wall
 
 // left wall: logo sign + bookshelf + clock
 for(let z=0.6;z<4.8;z+=0.12)el("polygon",{points:P([iso(0,z,8),iso(0,z+0.08,8),iso(0,z+0.08,WH-8),iso(0,z,WH-8)]),fill:"#5a3e2b"});
 const s=[iso(0,1.2,95),iso(0,4.2,95),iso(0,4.2,140),iso(0,1.2,140)];el("polygon",{points:P(s),fill:"rgba(11,18,34,.0)"});
 {const lp=iso(0,4.6,150);el("image",{href:"assets/icon-192.png",x:-22,y:-22,width:44,height:44,transform:`translate(${lp[0]} ${lp[1]}) skewY(-26.57)`})}
 const sc=iso(0,2.7,117);el("text",{class:"sign",x:0,y:7,fill:"#ffbe28","font-family":"Tajawal","font-weight":"900","font-size":"22","text-anchor":"middle",transform:`translate(${sc[0]} ${sc[1]}) skewY(-26.57)`}).textContent="سالفة ستوديو";
 const bs=[[0,5.4],[0,7.6]];box(svg,0,5.4,0.35,2.2,0,120,"#c4a07a","#b8946a","#a5835c");
 for(let r=0;r<4;r++){for(let k=0;k<7;k++){const cols=["#7c2d12","#1e3a5f","#d6c7a1","#2f4f3f","#3b3b3b","#8a6d3b"];const y0=5.55+k*0.29;el("polygon",{points:P([iso(0.36,y0,10+r*28),iso(0.36,y0+0.22,10+r*28),iso(0.36,y0+0.22,32+r*28),iso(0.36,y0,32+r*28)]),fill:cols[(r+k)%6]});}}
 const ck=iso(0,8.9,125);el("circle",{cx:ck[0],cy:ck[1],r:16,fill:"#fff",stroke:"#555","stroke-width":3});el("line",{x1:ck[0],y1:ck[1],x2:ck[0],y2:ck[1]-10,stroke:"#333","stroke-width":2});el("line",{x1:ck[0],y1:ck[1],x2:ck[0]+7,y2:ck[1]+3,stroke:"#333","stroke-width":2});
 // floor
 el("polygon",{points:P([iso(0,0),iso(N,0),iso(N,N),iso(0,N)]),fill:"#d9c09a"});
 for(let i=0;i<=N*2;i++){const t=i/2;el("line",{x1:iso(t,0)[0],y1:iso(t,0)[1],x2:iso(t,N)[0],y2:iso(t,N)[1],stroke:"#b39370","stroke-width":0.8,opacity:.5});}
 // zone rugs with border
 const Z={research:[0.3,0.6,3.3,4.6],production:[3.5,0.6,6.5,4.6],publish:[6.7,0.6,9.7,4.6],visual:[0.3,5.4,3.3,9.4],growth:[3.5,5.4,6.5,9.4],community:[6.7,5.4,9.7,9.4]};D.zones.forEach(z=>{if(z.r)Z[z.id]=z.r});
 D.zones.forEach(z=>{const r=Z[z.id];if(!r)return;el("polygon",{points:P([iso(r[0],r[1]),iso(r[2],r[1]),iso(r[2],r[3]),iso(r[0],r[3])]),fill:mix(z.color,.7),opacity:.5,stroke:z.color,"stroke-width":2.5,"stroke-linejoin":"round"});
  const c=iso(r[2]-0.15,(r[1]+r[3])/2);});
 // meeting table (center front) + plants
 el("ellipse",{cx:iso(5,5)[0],cy:iso(5,5)[1]+6,rx:40,ry:20,fill:"#000",opacity:.18,filter:"url(#soft)"});
}
function person(g,cx,cy,a,i,zc){
 const skin=SKIN[i%SKIN.length],hair=HAIR[i%HAIR.length],thobe=i%5===0||i%5===3,col=thobe?"#f4f3ef":["#f5f5f2","#8fa9c7","#2c3e5a","#d8d2c4","#5d6b78"][i%5];
 // chair
 el("ellipse",{cx:cx,cy:cy+16,rx:20,ry:9,fill:"#000",opacity:.18},g);
 
 el("rect",{x:cx-16,y:cy+2,width:32,height:9,rx:4,fill:"#353a47"},g);
 // body
 const b=el("g",{class:"body"},g);
 el("path",{d:`M${cx-13} ${cy+4} Q${cx-14} ${cy-22} ${cx} ${cy-24} Q${cx+14} ${cy-22} ${cx+13} ${cy+4} Z`,fill:col},b);
 el("circle",{cx:cx,cy:cy-36,r:12,fill:skin},b);
 if(thobe){el("path",{d:`M${cx-14} ${cy-34} Q${cx-15} ${cy-52} ${cx} ${cy-52} Q${cx+15} ${cy-52} ${cx+14} ${cy-34} L${cx+12} ${cy-18} L${cx-12} ${cy-18} Z`,fill:"#ffffff",stroke:"#e3e3e3","stroke-width":1},b);el("ellipse",{cx:cx,cy:cy-46,rx:11,ry:3.2,fill:"none",stroke:"#111","stroke-width":2.6},b)}
 else el("path",{d:`M${cx-12.5} ${cy-34} Q${cx-13} ${cy-50} ${cx} ${cy-50} Q${cx+13} ${cy-50} ${cx+12.5} ${cy-34} Q${cx} ${cy-29} ${cx-12.5} ${cy-34} Z`,fill:hair},b);
 el("circle",{cx:cx+7,cy:cy-6,r:2.6,fill:zc},b);
 el("rect",{x:cx-4,y:cy-26,width:8,height:4,rx:2,fill:skin},b);
 const ar=el("g",{class:"arms"},g);
 el("path",{d:`M${cx-12} ${cy-14} Q${cx-18} ${cy-26} ${cx-10} ${cy-34}`,stroke:col,"stroke-width":6,fill:"none","stroke-linecap":"round"},ar);
 el("path",{d:`M${cx+12} ${cy-14} Q${cx+18} ${cy-26} ${cx+10} ${cy-34}`,stroke:col,"stroke-width":6,fill:"none","stroke-linecap":"round"},ar);
 el("rect",{x:cx-15,y:cy-20,width:30,height:24,rx:8,fill:"#2b2f3a",opacity:.92},g);
}
function desk(a,i,D,zc){
 const g=el("g",{class:"desk st-"+a.status+(a.status==="working"?" working":""),tabindex:0,role:"button","data-head":a.head?"1":"0","aria-label":a.name+": "+a.task});
 const x=a.x+0.25,y=a.y+0.45,w=1.5,d=0.75,H=30;
 // shadow
 const sh=iso(x+w/2,y+d/2);el("ellipse",{cx:sh[0],cy:sh[1]+6,rx:62,ry:22,fill:"#000",opacity:.16,filter:"url(#soft)"},g);
 // desk legs + top
 [[x+0.05,y+d-0.08],[x+w-0.12,y+d-0.08]].forEach(p=>box(g,p[0],p[1],0.07,0.07,0,H,"#eceef1","#d9dce0","#c7cbd0"));
 box(g,x,y,w,d,H,6,"#d6b88e","#bf9f74","#a98a62");
 // monitor
 const mx=x+w/2-0.3,my=y+0.08;box(g,mx+0.27,my+0.05,0.06,0.06,H+6,14,"#555","#444","#333");
 const m=[iso(mx,my,H+20),iso(mx+0.6,my,H+20),iso(mx+0.6,my,H+52),iso(mx,my,H+52)];el("polygon",{points:P(m),fill:"#111827"},g);
 const m2=[iso(mx+0.04,my,H+23),iso(mx+0.56,my,H+23),iso(mx+0.56,my,H+49),iso(mx+0.04,my,H+49)];
 el("polygon",{class:"screen",points:P(m2),fill:"#0e1420"},g);
 el("polygon",{points:P([iso(mx+0.04,my,H+45),iso(mx+0.56,my,H+45),iso(mx+0.56,my,H+49),iso(mx+0.04,my,H+49)]),fill:a.status==="blocked"?"#b91c1c":a.status==="working"?"#2f6fdb":a.status==="recent"?"#2b6f86":a.status==="scheduled"?"#b7791f":"#3a4656"},g);
 for(let k=0;k<4;k++)el("polygon",{points:P([iso(mx+0.12,my,H+28+k*4.5),iso(mx+0.12+0.12+((k*7)%5)*0.06,my,H+28+k*4.5),iso(mx+0.12+0.12+((k*7)%5)*0.06,my,H+30+k*4.5),iso(mx+0.12,my,H+30+k*4.5)]),fill:"rgba(200,215,235,.5)"},g);
 // keyboard + mug
 el("polygon",{points:P([iso(x+0.5,y+0.42,H+6),iso(x+1.0,y+0.42,H+6),iso(x+1.0,y+0.56,H+6),iso(x+0.5,y+0.56,H+6)]),fill:"#cfd4dc"},g);
 const mg=iso(x+1.3,y+0.45,H+6);el("rect",{x:mg[0]-5,y:mg[1]-12,width:10,height:12,rx:2,fill:(i%2?"#ffffff":"#2c3e5a")},g);
 // person in front of the desk, back to the viewer
 const pc=iso(x+w/2-0.1,y+d+0.32);person(g,pc[0],pc[1],a,i,zc);
 // name tag
 const T=iso(x+w/2,y+0.2,(i%2)?96:124);const tg=el("g",{class:"tag",filter:"url(#lift)"},g);
 const nm=(a.system?"⚙️ ":a.head?"★ ":"")+a.name,cw=Math.max(84,nm.length*9.6+34),ch=28,cx=T[0]-cw/2,cy=T[1]-ch;
 el("rect",{class:"bg",x:cx,y:cy,width:cw,height:ch,rx:12,fill:"#ffffff",stroke:"#e4e7ec","stroke-width":1},tg);
 el("rect",{x:cx,y:cy,width:5,height:ch,rx:3,fill:zc},tg);
 el("circle",{class:"sdot",cx:cx+15,cy:cy+14,r:4.5,fill:STF(a.status)[1]},tg);
 el("text",{x:cx+cw/2+6,y:cy+19,fill:"#0b1222","font-family":"Tajawal","font-weight":"900","font-size":"13","text-anchor":"middle"},tg).textContent=nm;
 el("polygon",{points:P([[T[0]-7,T[1]],[T[0]+7,T[1]],[T[0],T[1]+8]]),fill:"#fff"},tg);
 el("circle",{class:"pdot",cx:T[0],cy:T[1]-10,r:8,fill:"#e8edf5",stroke:"#0b1222","stroke-width":3},g);el("circle",{class:"pdot ps",cx:T[0]+7,cy:T[1]-17,r:4,fill:STF(a.status)[1],stroke:"#0b1222","stroke-width":1.5},g);
 const pick=()=>{document.querySelectorAll(".desk.sel").forEach(n=>n.classList.remove("sel"));g.classList.add("sel");show(a,D,zc);pop2(a,g)};g._a=a;g._pick=pick;
 g.addEventListener("click",pick);g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick()}});
 return g;
}
(function(){const w=document.getElementById("isowrap");if(!w)return;const c=()=>{const sv=document.getElementById("iso");if(matchMedia("(max-width:760px)").matches&&sv&&!sv.dataset.vb){try{ // crop to the desks (no wall or sky band) so the desks start at the top of the phone frame
 sv.querySelectorAll(".clu2").forEach(n=>n.remove());sv.querySelectorAll(".inclu").forEach(d=>d.classList.remove("inclu")); // measure every pin, not just the ones left out of a «+N»
 const ds=[...sv.querySelectorAll(".desk")].map(d=>d.getBBox()).filter(b=>b.width>0);if(ds.length){const x0=Math.min(...ds.map(b=>b.x)),y0=Math.min(...ds.map(b=>b.y)),x1=Math.max(...ds.map(b=>b.x+b.width)),y1=Math.max(...ds.map(b=>b.y+b.height));sv.dataset.vb=sv.getAttribute("viewBox");sv.setAttribute("viewBox",`${x0-16} ${y0-24} ${x1-x0+32} ${y1-y0+40}`)}}catch(e){}if(typeof clu2dSoon==="function")clu2dSoon();}if(w.scrollWidth<=w.clientWidth)return;const s=getComputedStyle(w).direction==="rtl"?-1:1;w.scrollLeft=s*(w.scrollWidth-w.clientWidth)/2};const cc=()=>{try{document.fonts.ready.then(()=>requestAnimationFrame(c))}catch(e){c()}}; // crop once the names have their real font, so every load crops the same
 if(document.readyState==="complete")cc();else addEventListener("load",cc);setTimeout(cc,600)})();
function pop2(a,g){const p=document.getElementById("pop2");if(!p||!matchMedia("(max-width:760px)").matches)return;const st=p.parentNode.getBoundingClientRect(),r=g.getBoundingClientRect();
 p.innerHTML=`<button type="button" aria-label="سكّر">×</button><b>${E((a.system?"⚙️ ":a.head?"★ ":"")+a.name)}</b> <span class="st">· ${E(STF(a.status)[0])}</span><div>${E(a.task)}</div>`;p.hidden=false;
 const top=r.bottom-st.top+6;p.style.top=Math.min(top,st.height-p.offsetHeight-6)+"px";if(top>st.height-p.offsetHeight-6)p.style.top=Math.max(6,r.top-st.top-p.offsetHeight-6)+"px";
 p.querySelector("button").onclick=()=>{p.hidden=true;g.classList.remove("sel")}}
function plant(x,y){const q=iso(x,y);el("ellipse",{cx:q[0],cy:q[1]+4,rx:18,ry:8,fill:"#000",opacity:.18});el("path",{d:`M${q[0]-12} ${q[1]} L${q[0]+12} ${q[1]} L${q[0]+9} ${q[1]-22} L${q[0]-9} ${q[1]-22} Z`,fill:"#b5835a"});
 [[0,-44,16],[-12,-34,12],[12,-34,12],[0,-58,10]].forEach(c=>el("circle",{cx:q[0]+c[0],cy:q[1]+c[1],r:c[2],fill:"#2f9e5b"}));}
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function show(a,D,zc){const z=D.zones.find(z=>z.id===a.zone)||{};
 document.getElementById("agent").innerHTML=`<div class="agent-head"><div class="avatar" data-css="background:${E(zc)}">${E(a.name.replace("ال","").slice(0,1))}</div><div><h3 data-css="margin:0">${E(a.name)}</h3><p>${E(a.en)} · ${E(z.name||"")}${a.head?" · ★ رئيس المكتب":""}${a.system?" · ⚙️ "+E(a.kind||"نظام آلي")+"، مو موظف":""}</p></div></div>
 <div class="task"><span class="pill" data-css="margin-bottom:6px"><i data-css="background:${STF(a.status)[1]};border-radius:50%"></i>${STF(a.status)[0]}</span><div data-css="margin-top:6px">${E(a.task)}</div></div>${a.contract?`<dl class="ctr" data-css="margin:10px 0 0;display:grid;gap:6px;font-size:.88rem;line-height:1.6"><div><dt data-css="color:var(--mut)">📊 الرقم اللي يملكه</dt><dd data-css="margin:0">${E(a.contract.kpi)}</dd></div><div><dt data-css="color:var(--mut)">📥 يستلم من</dt><dd data-css="margin:0">${E(a.contract.from)}</dd></div><div><dt data-css="color:var(--mut)">📤 يسلّم</dt><dd data-css="margin:0">${E(a.contract.to)}</dd></div><div><dt data-css="color:var(--mut)">✅ جاهز لما</dt><dd data-css="margin:0">${E(a.contract.done)}</dd></div></dl>`:""}${a.rank?`<div class="rank" data-css="margin:10px 0 0;padding:8px 10px;border:1px solid var(--line);border-radius:12px;font-size:.88rem;line-height:1.6"><b>${E(a.rank.name)}</b> · ${E(a.rank.points)} نقطة${a.rank.next===0?" · ⬆️ مستحق ترقية":a.rank.next?` · باقي ${E(a.rank.next)} للرتبة الجاية`:""}<br><span data-css="color:var(--mut)">${E(a.rank.perk)}</span></div>`:""}${a.last?`<p data-css="margin:8px 0 0;font-size:.85rem;color:var(--mut)">🕒 آخر شغل مسجّل: ${E(LT(a.last))}${a.ev?`<br><span dir="ltr" data-css="unicode-bidi:isolate;font-size:.78rem;overflow-wrap:anywhere">📎 ${E(a.ev)}</span>`:""}</p>`:""}`+tokFor(a.id);}
function intro(D){const st=D.agents.filter(a=>!a.system),sy=D.agents.length-st.length;document.getElementById("agent").innerHTML=`<h3>الفريق</h3><p data-css="margin:0;color:var(--mut)"><b data-css="color:var(--fg)">${st.length} بهالدور من ${D.staff_total||st.length}</b> وكيل ذكاء اصطناعي${sy?` (+ ${sy} أنظمة آلية)`:""}، وصاحب القناة يعتمد قبل النشر.</p>${(D.standby||[]).length?`<p data-css="margin:8px 0 0;color:var(--mut);font-size:.9rem">⏸ بالانتظار: ${D.standby.map(s=>`<b>${E(s.name)}</b> (${E(s.when)})`).join(" · ")}</p>`:""}
 <div class="legend">${D.zones.map(z=>`<span class="pill"><i data-css="background:${E(z.color)}"></i>${E(z.name)}</span>`).join("")}</div>
 <div class="legend">${Object.entries(ST).filter(([k])=>st.some(a=>a.status===k)).map(([k,v])=>`<span class="pill"><i data-css="background:${v[1]};border-radius:50%"></i>${v[0]} · ${st.filter(a=>a.status===k).length}</span>`).join("")}</div>`;}

// desk labels never sit on each other (desktop): working first, then heads, then the rest; each tries a few
// vertical offsets and otherwise collapses to hover-only. Labels also keep out of the title/chips band.
function declutter(){const sv=document.getElementById("iso");if(!sv)return;sv.querySelectorAll(".desk .tag.lblmin").forEach(t=>t.classList.remove("lblmin"));const tags=[...sv.querySelectorAll(".desk .tag")].filter(t=>getComputedStyle(t).display!=="none");if(!tags.length)return; // phone: only the working / just-delivered names are shown, still never on top of each other
 tags.forEach(t=>{t.removeAttribute("transform");t.classList.remove("lblmin");t.parentNode.classList.add("lbl")});sv.querySelectorAll(".desk.lbl").forEach(d=>{if(!tags.includes(d.querySelector(".tag")))d.classList.remove("lbl")});
 const ctm=sv.getScreenCTM();if(!ctm)return;const top=document.querySelector(".stage-top");let ban=-1e9;
 if(top&&getComputedStyle(top).position==="absolute"){const r=top.getBoundingClientRect();const p=sv.createSVGPoint();p.x=r.left;p.y=r.bottom+4;ban=p.matrixTransform(ctm.inverse()).y}
 const pr=t=>{const d=t.parentNode;return d.classList.contains("working")?0:d.getAttribute("data-head")==="1"?1:2};
 const L=tags.map(t=>({t,b:t.getBBox(),p:pr(t)})).sort((a,b)=>a.p-b.p||b.b.y-a.b.y);const placed=[];
 let xlo=-1e9,xhi=1e9;if(matchMedia("(max-width:760px)").matches){const vb=sv.viewBox.baseVal,sw=sv.getBoundingClientRect(),vr=(document.getElementById("isowrap")||sv.parentNode).getBoundingClientRect(),k=vb.width/sw.width;xlo=vb.x+(Math.max(vr.left,sw.left)-sw.left)*k+6;xhi=vb.x+(Math.min(vr.right,sw.right)-sw.left)*k-6} // phone: a name never hangs off the visible map
 const hit=(x,y,w,h)=>y<ban||x<xlo||x+w>xhi||placed.some(q=>x<q.x+q.w+3&&q.x<x+w+3&&y<q.y+q.h+3&&q.y<y+h+3);
 L.forEach(o=>{const b=o.b;for(const [dx,dy] of [[0,0],[0,-32],[0,32],[b.width/2+8,0],[-b.width/2-8,0],[0,-64],[0,64],[b.width/2+8,-32],[-b.width/2-8,-32],[0,-96],[b.width,0],[-b.width,0],[b.width,32],[-b.width,32],[b.width,-32],[-b.width,-32]]){if(!hit(b.x+dx,b.y+dy,b.width,b.height)){if(dx||dy)o.t.setAttribute("transform",`translate(${dx} ${dy})`);placed.push({x:b.x+dx,y:b.y+dy,w:b.width,h:b.height});return}}o.t.classList.add("lblmin");o.t.parentNode.classList.remove("lbl")})}
// phone: pins closer than 64 px merge into one «+N» pin; tapping it lists the names
function clu2d(){const sv=document.getElementById("iso");if(!sv)return;sv.querySelectorAll(".clu2").forEach(n=>n.remove());const ds=[...sv.querySelectorAll(".desk")];ds.forEach(d=>d.classList.remove("inclu"));if(!matchMedia("(max-width:760px)").matches)return;
 const named=d=>!sv.classList.contains("notags")&&(d.classList.contains("st-working")||d.classList.contains("st-recent"))&&!d.querySelector(".tag.lblmin"); // a desk with its name showing stays out of «+N»
 const pts=ds.filter(d=>!named(d)).map(d=>{const c=d.querySelector(".pdot:not(.ps)");if(!c)return null;const r=c.getBoundingClientRect();if(!r.width)return null;return {d,x:r.left+r.width/2,y:r.top+r.height/2,cx:+c.getAttribute("cx"),cy:+c.getAttribute("cy")}}).filter(Boolean);
 const vb=sv.viewBox&&sv.viewBox.baseVal,sw=sv.getBoundingClientRect(),vw=document.getElementById("isowrap")||sv.parentNode,vr=vw.getBoundingClientRect(),k=vb&&vb.width?vb.width/sw.width:1;
 // merge until no two groups sit closer than 64 px, measured where the chip is really drawn (after it is kept inside the frame)
 const lo=vb&&vb.width?vb.x+(Math.max(vr.left,sw.left)-sw.left)*k+24:-1e9,hi=vb&&vb.width?vb.x+(Math.min(vr.right,sw.right)-sw.left)*k-24:1e9,y0=vb&&vb.width?vb.y+24:-1e9,y1=vb&&vb.width?vb.y+vb.height-24:1e9,TH=64*k;
 const fix=c=>{if(c.m.length>1){c.cx=Math.min(Math.max(c.cx,lo),hi);c.cy=Math.min(Math.max(c.cy,y0),y1)}return c};
 let CL=pts.map(p=>({cx:p.cx,cy:p.cy,m:[p]}));for(;;){let bi=-1,bj=-1,bd=TH;for(let i=0;i<CL.length;i++)for(let j=i+1;j<CL.length;j++){const d=Math.hypot(CL[i].cx-CL[j].cx,CL[i].cy-CL[j].cy);if(d<bd){bd=d;bi=i;bj=j}}if(bi<0)break;
  const m=CL[bi].m.concat(CL[bj].m),av=key=>m.reduce((s,p)=>s+p[key],0)/m.length;CL.splice(bj,1);CL[bi]=fix({cx:av("cx"),cy:av("cy"),m})}
 CL.filter(c=>c.m.length>1).forEach(c=>{ // keep the whole chip inside the visible frame
  c.m.forEach(p=>p.d.classList.add("inclu"));const g=el("g",{class:"clu2",tabindex:0,role:"button","aria-label":c.m.length+" موظفين هنا، اضغط تشوف أسماءهم"},sv);
  el("circle",{cx:c.cx,cy:c.cy,r:18,fill:"#0c1422",stroke:"#e8edf5","stroke-width":2},g);const t=el("text",{x:c.cx,y:c.cy+6,"text-anchor":"middle","font-family":"Tajawal","font-weight":"900","font-size":"17",fill:"#fff",direction:"ltr"},g);t.textContent="+"+c.m.length;
  const open=()=>popList(c.m.map(p=>p.d),g);g.addEventListener("click",open);g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open()}})})}
function popList(ds,g,ttl){const p=document.getElementById("pop2");if(!p)return;const st=p.parentNode.getBoundingClientRect(),r=g.getBoundingClientRect();
 p.innerHTML=`<button type="button" aria-label="سكّر">×</button><b>${E(ttl||ds.length+" موظفين هنا")}</b><div class="plist">${ds.map((d,i)=>`<button type="button" class="pl" data-i="${i}"><i data-css="background:${STF(d._a.status)[1]}"></i>${E((d._a.head?"★ ":"")+d._a.name)}${ttl&&d._a.task?`<small data-css="display:block;color:#cbd5e1;font-weight:400">${E(String(d._a.task).replace(/\s*\([^)]*\)\s*$/,"").replace(/جولة\s*\d+\s*·\s*/g,"").replace(/\s*·\s*\d{4}-\d{2}-\d{2}/g,"").trim().replace(/^(.{29}).+$/,(m,x)=>x.trim()+"…"))}</small>`:""}</button>`).join("")}</div>`;p.hidden=false;
 const top=r.bottom-st.top+6;p.style.top=Math.min(top,st.height-p.offsetHeight-6)+"px";if(top>st.height-p.offsetHeight-6)p.style.top=Math.max(6,r.top-st.top-p.offsetHeight-6)+"px";
 p.querySelector("button").onclick=()=>{p.hidden=true};p.querySelectorAll(".pl").forEach(b=>b.onclick=()=>ds[+b.dataset.i]._pick());if(+p.style.top.replace("px","")<6)p.style.top="6px"}
// the header count («N يشتغلون الحين») opens the list of who is working, so every one of them is reachable on phone too
(function(){const w=document.getElementById("working"),ch=w&&w.parentNode;if(!ch)return;ch.setAttribute("role","button");ch.tabIndex=0;ch.style.cursor="pointer";ch.style.pointerEvents="auto";
 const go=e=>{e.stopPropagation();const ds=[...document.querySelectorAll("#iso .desk")].filter(g=>g._a&&!g._a.system&&g._a.status==="working");if(ds.length)popList(ds,ch,ds.length+" يشتغلون الحين")};
 ch.addEventListener("click",go);ch.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go(e)}})})();
let _dc;addEventListener("resize",()=>{clearTimeout(_dc);_dc=setTimeout(()=>{declutter();clu2d()},150)});
// cluster only once the layout has settled: fonts in, two frames later, and again whenever the map changes size
function clu2dSoon(){const go=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{declutter();clu2d()}));try{document.fonts.ready.then(go)}catch(e){go()}}
(function(){const sv=document.getElementById("iso");if(sv&&window.ResizeObserver){let w0=0,h0=0;new ResizeObserver(e=>{const r=e[0].contentRect;if(Math.abs(r.width-w0)<1&&Math.abs(r.height-h0)<1)return;w0=r.width;h0=r.height;clu2dSoon()}).observe(sv)}})();
function render(D){
 svg.innerHTML="";defs();room(D);
 const zc={};D.zones.forEach(z=>zc[z.id]=z.color);
 const items=D.agents.map((a,i)=>({k:a.x+a.y,f:()=>desk(a,i,D,zc[a.zone]||"#888")}));
 [[9.5,0.4],[0.5,9.5],[9.5,9.5],[4.95,4.95]].forEach(p=>items.push({k:p[0]+p[1],f:()=>plant(p[0],p[1])}));
 items.sort((a,b)=>a.k-b.k).forEach(it=>it.f());
 requestAnimationFrame(declutter);clu2dSoon();
 intro(D);
 const R=document.getElementById("roster");R.innerHTML='<h3 data-css="margin:0;font-size:1rem">كل الموظفين حسب المكتب</h3>'+D.zones.map(z=>`<div><h4><i data-css="background:${E(z.color)}"></i>${E(z.name)}</h4><div class="rw">${D.agents.filter(a=>a.zone===z.id).map(a=>`<button type="button" data-id="${E(a.id)}" aria-pressed="false">${a.system?"⚙️ ":a.head?"★ ":""}${E(a.name)}</button>`).join("")}</div></div>`).join("");
 R.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{const a=D.agents.find(x=>x.id===b.dataset.id);if(!a)return;R.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed","false"));b.setAttribute("aria-pressed","true");document.querySelectorAll(".desk.sel").forEach(n=>n.classList.remove("sel"));const g=[...document.querySelectorAll(".desk")].find(n=>(n.getAttribute("aria-label")||"").startsWith(a.name+":"));if(g)g.classList.add("sel");show(a,D,zc[a.zone]||"#888");document.getElementById("agent").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"nearest"})}));
 {const w=document.getElementById("working");w.textContent=workingText(D);w.parentNode.classList.toggle("quiet",!D.agents.some(a=>!a.system&&a.status==="working"))}legend1();
 kpis(D);feed(D);waiting(D);
}
(function(){const b=document.getElementById("names2"),sv=document.getElementById("iso");if(!b||!sv)return;b.addEventListener("click",()=>{const on=sv.classList.toggle("notags");b.setAttribute("aria-pressed",on?"false":"true");clu2d()})})();
function tick(){const n=BNOW();const c=document.getElementById("clock");if(c&&n)c.textContent="البحرين · "+T12(n.slice(11))}
render(window.OFFICE);tick();setInterval(tick,30000);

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
fetch("data/office.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(d=>{if(d){window.OFFICE=FLOORF(d);render(window.OFFICE)}}).catch(()=>{});
})();
