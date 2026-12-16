(function(){var F=window.FLOOR||1;window.FLOORF=function(d){d=JSON.parse(JSON.stringify(d));d.zones=d.zones.filter(function(z){return (z.floor||1)===F});d.agents=d.agents.filter(function(a){return (a.floor||1)===F});if(F!==1)d.standby=[];return d};window.OFFICE=window.FLOORF(window.OFFICE)})();
(function(){
const ST={working:["يشتغل الحين","#4cc38a"],idle:["جاهز","#a9b6cc"],recent:["اشتغل قبل شوي","#7aa7ff"],scheduled:["مجدول","#ffbe28"],blocked:["موقف","#ef5350"]};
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
 const sc=iso(0,2.7,117);el("text",{x:0,y:7,fill:"#ffbe28","font-family":"Tajawal","font-weight":"900","font-size":"22","text-anchor":"middle",transform:`translate(${sc[0]} ${sc[1]}) skewY(-26.57)`}).textContent="سالفة ستوديو";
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
 const g=el("g",{class:"desk st-"+a.status+(a.status==="working"?" working":""),tabindex:0,role:"button","aria-label":a.name+": "+a.task});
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
 el("polygon",{points:P([iso(mx+0.04,my,H+45),iso(mx+0.56,my,H+45),iso(mx+0.56,my,H+49),iso(mx+0.04,my,H+49)]),fill:a.status==="blocked"?"#b91c1c":a.status==="idle"?"#3a4656":a.status==="scheduled"?"#b7791f":"#2f6fdb"},g);
 for(let k=0;k<4;k++)el("polygon",{points:P([iso(mx+0.12,my,H+28+k*4.5),iso(mx+0.12+0.12+((k*7)%5)*0.06,my,H+28+k*4.5),iso(mx+0.12+0.12+((k*7)%5)*0.06,my,H+30+k*4.5),iso(mx+0.12,my,H+30+k*4.5)]),fill:"rgba(200,215,235,.5)"},g);
 // keyboard + mug
 el("polygon",{points:P([iso(x+0.5,y+0.42,H+6),iso(x+1.0,y+0.42,H+6),iso(x+1.0,y+0.56,H+6),iso(x+0.5,y+0.56,H+6)]),fill:"#cfd4dc"},g);
 const mg=iso(x+1.3,y+0.45,H+6);el("rect",{x:mg[0]-5,y:mg[1]-12,width:10,height:12,rx:2,fill:(i%2?"#ffffff":"#2c3e5a")},g);
 // person in front of the desk, back to the viewer
 const pc=iso(x+w/2-0.1,y+d+0.32);person(g,pc[0],pc[1],a,i,zc);
 // name tag
 const T=iso(x+w/2,y+0.2,(i%2)?96:124);const tg=el("g",{class:"tag",filter:"url(#lift)"},g);
 const nm=(a.head?"★ ":"")+a.name,cw=Math.max(84,nm.length*9.6+34),ch=28,cx=T[0]-cw/2,cy=T[1]-ch;
 el("rect",{class:"bg",x:cx,y:cy,width:cw,height:ch,rx:12,fill:"#ffffff",stroke:"#e4e7ec","stroke-width":1},tg);
 el("rect",{x:cx,y:cy,width:5,height:ch,rx:3,fill:zc},tg);
 el("circle",{class:"sdot",cx:cx+15,cy:cy+14,r:4.5,fill:ST[a.status][1]},tg);
 el("text",{x:cx+cw/2+6,y:cy+19,fill:"#0b1222","font-family":"Tajawal","font-weight":"900","font-size":"13","text-anchor":"middle"},tg).textContent=nm;
 el("polygon",{points:P([[T[0]-7,T[1]],[T[0]+7,T[1]],[T[0],T[1]+8]]),fill:"#fff"},tg);
 const pick=()=>{document.querySelectorAll(".desk.sel").forEach(n=>n.classList.remove("sel"));g.classList.add("sel");show(a,D,zc)};
 g.addEventListener("click",pick);g.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();pick()}});
 return g;
}
function plant(x,y){const q=iso(x,y);el("ellipse",{cx:q[0],cy:q[1]+4,rx:18,ry:8,fill:"#000",opacity:.18});el("path",{d:`M${q[0]-12} ${q[1]} L${q[0]+12} ${q[1]} L${q[0]+9} ${q[1]-22} L${q[0]-9} ${q[1]-22} Z`,fill:"#b5835a"});
 [[0,-44,16],[-12,-34,12],[12,-34,12],[0,-58,10]].forEach(c=>el("circle",{cx:q[0]+c[0],cy:q[1]+c[1],r:c[2],fill:"#2f9e5b"}));}
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function show(a,D,zc){const z=D.zones.find(z=>z.id===a.zone)||{};
 document.getElementById("agent").innerHTML=`<div class="agent-head"><div class="avatar" data-css="background:${E(zc)}">${E(a.name.replace("ال","").slice(0,1))}</div><div><h3 data-css="margin:0">${E(a.name)}</h3><p>${E(a.en)} · ${E(z.name||"")}${a.head?" · ★ رئيس المكتب":""}</p></div></div>
 <div class="task"><span class="pill" data-css="margin-bottom:6px"><i data-css="background:${ST[a.status][1]};border-radius:50%"></i>${ST[a.status][0]}</span><div data-css="margin-top:6px">${E(a.task)}</div></div>${a.contract?`<dl class="ctr" data-css="margin:10px 0 0;display:grid;gap:6px;font-size:.88rem;line-height:1.6"><div><dt data-css="color:var(--mut)">📊 الرقم اللي يملكه</dt><dd data-css="margin:0">${E(a.contract.kpi)}</dd></div><div><dt data-css="color:var(--mut)">📥 يستلم من</dt><dd data-css="margin:0">${E(a.contract.from)}</dd></div><div><dt data-css="color:var(--mut)">📤 يسلّم</dt><dd data-css="margin:0">${E(a.contract.to)}</dd></div><div><dt data-css="color:var(--mut)">✅ جاهز لما</dt><dd data-css="margin:0">${E(a.contract.done)}</dd></div></dl>`:""}${a.rank?`<div class="rank" data-css="margin:10px 0 0;padding:8px 10px;border:1px solid var(--line);border-radius:12px;font-size:.88rem;line-height:1.6"><b>${E(a.rank.name)}</b> · ${E(a.rank.points)} نقطة${a.rank.next===0?" · ⬆️ مستحق ترقية":a.rank.next?` · باقي ${E(a.rank.next)} للرتبة الجاية`:""}<br><span data-css="color:var(--mut)">${E(a.rank.perk)}</span></div>`:""}${a.last?`<p data-css="margin:8px 0 0;font-size:.85rem;color:var(--mut)">🕒 آخر شغل مسجّل: ${E(a.last)}</p>`:""}`;}
function intro(D){document.getElementById("agent").innerHTML=`<h3>الفريق</h3><p data-css="margin:0;color:var(--mut)">${D.agents.length} وكيل ذكاء اصطناعي يشتغلون على القناة، وصاحب القناة يعتمد قبل النشر.</p>${(D.standby||[]).length?`<p data-css="margin:8px 0 0;color:var(--mut);font-size:.9rem">⏸ بالانتظار: ${D.standby.map(s=>`<b>${E(s.name)}</b> (${E(s.when)})`).join(" · ")}</p>`:""}
 <div class="legend">${D.zones.map(z=>`<span class="pill"><i data-css="background:${E(z.color)}"></i>${E(z.name)}</span>`).join("")}</div>
 <div class="legend">${Object.entries(ST).map(([k,v])=>`<span class="pill"><i data-css="background:${v[1]};border-radius:50%"></i>${v[0]} · ${D.agents.filter(a=>a.status===k).length}</span>`).join("")}</div>`;}
function render(D){
 svg.innerHTML="";defs();room(D);
 const zc={};D.zones.forEach(z=>zc[z.id]=z.color);
 const items=D.agents.map((a,i)=>({k:a.x+a.y,f:()=>desk(a,i,D,zc[a.zone]||"#888")}));
 [[9.5,0.4],[0.5,9.5],[9.5,9.5],[4.95,4.95]].forEach(p=>items.push({k:p[0]+p[1],f:()=>plant(p[0],p[1])}));
 items.sort((a,b)=>a.k-b.k).forEach(it=>it.f());
 intro(D);
 const R=document.getElementById("roster");R.innerHTML='<h3 data-css="margin:0;font-size:1rem">كل الموظفين حسب المكتب</h3>'+D.zones.map(z=>`<div><h4><i data-css="background:${E(z.color)}"></i>${E(z.name)}</h4><div class="rw">${D.agents.filter(a=>a.zone===z.id).map(a=>`<button type="button" data-id="${E(a.id)}" aria-pressed="false">${a.head?"★ ":""}${E(a.name)}</button>`).join("")}</div></div>`).join("");
 R.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{const a=D.agents.find(x=>x.id===b.dataset.id);if(!a)return;R.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed","false"));b.setAttribute("aria-pressed","true");document.querySelectorAll(".desk.sel").forEach(n=>n.classList.remove("sel"));const g=[...document.querySelectorAll(".desk")].find(n=>(n.getAttribute("aria-label")||"").startsWith(a.name+":"));if(g)g.classList.add("sel");show(a,D,zc[a.zone]||"#888");document.getElementById("agent").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"nearest"})}));
 document.getElementById("working").textContent=D.agents.filter(a=>a.status==="working").length+" يشتغلون الحين";
 const s=D.stats;document.getElementById("kpis").innerHTML=[[s.subscribers,"مشترك يوتيوب"],[s.views.toLocaleString("en"),"مشاهدة يوتيوب"],[s.videos,"فيديو منشور"],[(s.tiktok_views_7d/1000).toFixed(1)+"K","تيك توك · 7 أيام"]].map(k=>`<div class="kpi"><b>${E(k[0])}</b><span>${E(k[1])}</span></div>`).join("");
 document.getElementById("upd").textContent="تحديث "+D.updated.slice(5,10).split("-").reverse().join("/");
 document.getElementById("feed").innerHTML=D.feed.map(f=>`<li><span class="dot" data-css="background:${KC[f.k]||"#a9b6cc"}"></span><time>${E(f.t.slice(5,10).split("-").reverse().join("/"))} · ${E(f.t.slice(11))}</time><span>${E(f.text)}</span></li>`).join("");
}
(function(){const b=document.getElementById("names2"),sv=document.getElementById("iso");if(!b||!sv)return;sv.classList.add("notags");b.addEventListener("click",()=>{const on=sv.classList.toggle("notags");b.setAttribute("aria-pressed",on?"false":"true")})})();
function tick(){try{document.getElementById("clock").textContent="البحرين · "+new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Bahrain",hour:"2-digit",minute:"2-digit"}).format(new Date())}catch(e){}}
render(window.OFFICE);tick();setInterval(tick,30000);
fetch("data/office.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(d=>{if(d){window.OFFICE=FLOORF(d);render(window.OFFICE)}}).catch(()=>{});
})();
