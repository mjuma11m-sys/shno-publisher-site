(function(){var F=window.FLOOR||1;window.FLOORF=function(d){d=JSON.parse(JSON.stringify(d));d.zones=d.zones.filter(function(z){return (z.floor||1)===F});d.agents=d.agents.filter(function(a){return (a.floor||1)===F});if(F!==1)d.standby=[];return d};window.OFFICE=window.FLOORF(window.OFFICE)})();
(function(){
const D0=window.OFFICE;
const ST={working:["يشتغل الحين","#4cc38a"],idle:["جاهز","#a9b6cc"],recent:["اشتغل قبل شوي","#7aa7ff"],scheduled:["مجدول","#ffbe28"],blocked:["موقف","#ef5350"]};
const KC={publish:"#8b5cf6",auto:"#f59e0b",report:"#10b981"};
const stage=document.getElementById("stage"),tagsEl=document.getElementById("tags"),toastEl=document.getElementById("toast");
const RM=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function panels(D){
 document.getElementById("working").textContent=D.agents.filter(a=>a.status==="working").length+" يشتغلون الحين";
 const s=D.stats;document.getElementById("kpis").innerHTML=[[s.subscribers,"مشترك يوتيوب"],[s.views.toLocaleString("en"),"مشاهدة يوتيوب"],[s.videos,"فيديو منشور"],[(s.tiktok_views_7d/1000).toFixed(1)+"K","تيك توك · 7 أيام"]].map(k=>`<div class="kpi"><b>${E(k[0])}</b><span>${E(k[1])}</span></div>`).join("");
 document.getElementById("upd").textContent="تحديث "+D.updated.slice(5,10).split("-").reverse().join("/");
 document.getElementById("feed").innerHTML=D.feed.map(f=>`<li><span class="dot" data-css="background:${KC[f.k]||"#a9b6cc"}"></span><time>${E(f.t.slice(5,10).split("-").reverse().join("/"))} · ${E(f.t.slice(11))}</time><span>${E(f.text)}</span></li>`).join("");
 intro(D);
}
function intro(D){document.getElementById("agent").innerHTML=`<h3>الفريق</h3><p data-css="margin:0;color:var(--mut)">${D.agents.length} وكيل ذكاء اصطناعي يشتغلون على القناة، وصاحب القناة يعتمد قبل النشر.</p>${(D.standby||[]).length?`<p data-css="margin:8px 0 0;color:var(--mut);font-size:.9rem">⏸ بالانتظار: ${D.standby.map(s=>`<b>${E(s.name)}</b> (${E(s.when)})`).join(" · ")}</p>`:""}
 <div class="legend">${D.zones.map(z=>`<span class="pill"><i data-css="background:${E(z.color)}"></i>${E(z.name)}</span>`).join("")}</div>
 <div class="legend">${Object.entries(ST).map(([k,v])=>`<span class="pill"><i data-css="background:${v[1]};border-radius:50%"></i>${v[0]} · ${D.agents.filter(a=>a.status===k).length}</span>`).join("")}</div>`;}
const E=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function show(a,D){const z=D.zones.find(z=>z.id===a.zone)||{};
 document.getElementById("agent").innerHTML=`<div class="agent-head"><div class="avatar" data-css="background:${E(z.color)}">${E(a.name.replace(/^ال/,"").slice(0,1))}</div><div><h3 data-css="margin:0">${E(a.name)}</h3><p>${E(a.en)} · ${E(z.name||"")}</p></div></div>
 <div class="task"><span class="pill"><i data-css="background:${ST[a.status][1]};border-radius:50%"></i>${ST[a.status][0]}</span><div data-css="margin-top:8px">${E(a.task)}</div></div>${a.contract?`<dl class="ctr" data-css="margin:10px 0 0;display:grid;gap:6px;font-size:.88rem;line-height:1.6"><div><dt data-css="color:var(--mut)">📊 الرقم اللي يملكه</dt><dd data-css="margin:0">${E(a.contract.kpi)}</dd></div><div><dt data-css="color:var(--mut)">📥 يستلم من</dt><dd data-css="margin:0">${E(a.contract.from)}</dd></div><div><dt data-css="color:var(--mut)">📤 يسلّم</dt><dd data-css="margin:0">${E(a.contract.to)}</dd></div><div><dt data-css="color:var(--mut)">✅ جاهز لما</dt><dd data-css="margin:0">${E(a.contract.done)}</dd></div></dl>`:""}${a.rank?`<div class="rank" data-css="margin:10px 0 0;padding:8px 10px;border:1px solid var(--line);border-radius:12px;font-size:.88rem;line-height:1.6"><b>${E(a.rank.name)}</b> · ${E(a.rank.points)} نقطة${a.rank.next===0?" · ⬆️ مستحق ترقية":a.rank.next?` · باقي ${E(a.rank.next)} للرتبة الجاية`:""}<br><span data-css="color:var(--mut)">${E(a.rank.perk)}</span></div>`:""}${a.last?`<p data-css="margin:8px 0 0;font-size:.85rem;color:var(--mut)">🕒 آخر شغل مسجّل: ${E(a.last)}</p>`:""}`;}
function clock(){try{document.getElementById("clock").textContent="البحرين · "+new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Bahrain",hour:"2-digit",minute:"2-digit"}).format(new Date())}catch(e){}}
function bahrainHour(){try{return +new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Bahrain",hour:"2-digit",hour12:false}).format(new Date())}catch(e){return 12}}
panels(D0);clock();setInterval(clock,30000);
if(!window.THREE){stage.insertAdjacentHTML("beforeend",`<div class="fallback">ما قدرنا نحمّل العرض الثلاثي الأبعاد. <a href="office-2d.html">افتح العرض المسطّح</a>.</div>`);return;}
let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true});}catch(e){stage.insertAdjacentHTML("beforeend",`<div class="fallback">جهازك ما يدعم WebGL. <a href="office-2d.html">افتح العرض المسطّح</a>.</div>`);return;}
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;stage.prepend(renderer.domElement);
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(36,1,0.1,200);
// day / night by Bahrain time
const h=bahrainHour(),night=(h>=19||h<6),dusk=(h>=17&&h<19);
scene.background=new THREE.Color(night?0x0a1020:0x16202e);scene.fog=new THREE.Fog(scene.background,45,90);
if(THREE.RoomEnvironment){const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new THREE.RoomEnvironment(),0.04).texture}
const hemi=new THREE.HemisphereLight(0xf4f1ea,0x4a4038,night?0.35:0.6);scene.add(hemi);
const sun=new THREE.DirectionalLight(night?0x8fa6e8:dusk?0xffc68a:0xfff4e0,night?0.25:dusk?0.9:1.25);sun.position.set(6,18,-16);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-0.0004;sun.shadow.radius=4;
Object.assign(sun.shadow.camera,{left:-22,right:22,top:18,bottom:-18,near:1,far:60});scene.add(sun);
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:new THREE.Color(c).convertSRGBToLinear(),roughness:.7,metalness:.02},o));
const box=(w,h,d,mat,x,y,z,p=scene,cast=true)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;p.add(m);return m};
const cyl=(rt,rb,h,mat,x,y,z,p=scene,seg=16)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m};
const tex=(w,h,draw,rep)=>{const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t};
const S=20,HALF=S/2,WHt=4.2,XR=18,FW=HALF+XR,FC=(XR-HALF)/2;
// floor: light oak planks with grain and staggered joints
const ft=tex(1024,1024,(x,w,h)=>{for(let i=0;i<32;i++){const off=(i*173)%512;for(let k=-1;k<2;k++){const tone=200+((i*37+k*11)%22);x.fillStyle=`rgb(${tone},${tone-38},${tone-86})`;x.fillRect(off+k*512,i*32,512,31)}
  for(let g=0;g<14;g++){x.strokeStyle=`rgba(120,80,40,${0.05+((i+g)%5)*0.015})`;x.beginPath();const y=i*32+3+g*2;x.moveTo(0,y);for(let s=0;s<=w;s+=64)x.lineTo(s,y+Math.sin(s*0.02+i+g)*1.2);x.stroke()}
  x.fillStyle="rgba(70,45,25,.55)";x.fillRect(0,i*32+31,w,1);x.fillRect(off,i*32,1.5,31);x.fillRect((off+512)%1024,i*32,1.5,31)}},[4,4]);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(FW,S),new THREE.MeshStandardMaterial({map:ft,roughness:.45,metalness:0}));floor.rotation.x=-Math.PI/2;floor.position.x=FC;ft.repeat.set(5.6,4);floor.receiveShadow=true;scene.add(floor);
// walls: warm plaster + baseboard; back wall = floor-to-ceiling glass with a Manama skyline outside
const wallM=M(0xe9e4dc,{roughness:.95});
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
const slat=M(0x5a3e2b,{roughness:.6});for(let z=-8.4;z<=-0.6;z+=0.22)box(0.08,WHt-0.4,0.14,slat,-HALF+0.05,WHt/2,z,scene,false);
const st=tex(1024,256,(x)=>{x.fillStyle="#ffbe28";x.font="900 120px Tajawal, 'IBM Plex Sans Arabic', sans-serif";x.textAlign="center";x.textBaseline="middle";x.direction="rtl";x.fillText("سالفة ستوديو",512,110);x.fillStyle="#e8e2d6";x.font="500 40px 'IBM Plex Sans Arabic', sans-serif";x.fillText("Salfa Studio",512,205)});
const sign=new THREE.Mesh(new THREE.PlaneGeometry(6.4,1.6),new THREE.MeshBasicMaterial({map:st,transparent:true,toneMapped:false}));sign.rotation.y=Math.PI/2;sign.position.set(-HALF+0.2,2.6,-4.5);scene.add(sign);
// shelf with real-looking books + plants in concrete pots
const shelf=new THREE.Group();scene.add(shelf);const oak=M(0xb8946a,{roughness:.55});
for(let r=0;r<5;r++)box(0.45,0.04,3.2,oak,-HALF+0.3,0.15+r*0.62,2,shelf);box(0.45,2.65,0.04,oak,-HALF+0.3,1.33,0.4,shelf);box(0.45,2.65,0.04,oak,-HALF+0.3,1.33,3.6,shelf);
const BC=[0x7c2d12,0x1e3a5f,0xd6c7a1,0x2f4f3f,0x3b3b3b,0x8a6d3b,0xe5e1d8];for(let r=0;r<4;r++){let z=0.5;while(z<3.4){const bw=0.06+((r*13+z*31)|0)%5*0.015,bh=0.38+((r+z*7)|0)%4*0.04;box(0.28,bh,bw,M(BC[((r*5+z*17)|0)%7],{roughness:.8}),-HALF+0.3,0.17+r*0.62+bh/2,z+bw/2,shelf);z+=bw+0.008}}
function plant(x,z,s=1){cyl(0.32*s,0.26*s,0.6*s,M(0x9a958d,{roughness:1}),x,0.3*s,z);const leaf=M(0x2e6b3f,{roughness:.8});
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
 const rc=new THREE.Color(z.color).lerp(new THREE.Color(0x8a8f96),0.72);const rug=new THREE.Mesh(new THREE.BoxGeometry(w,0.02,d),new THREE.MeshStandardMaterial({color:rc.convertSRGBToLinear(),map:cpt,roughness:1}));rug.position.set(cx,0.012,cz);rug.receiveShadow=true;scene.add(rug);
 box(w,0.025,0.06,M(z.color,{roughness:.6}),cx,0.02,cz-d/2,scene,false); // thin zone colour edge
 const pl=new THREE.PointLight(0xfff2de,night?0.55:0.25,9,2);pl.position.set(cx,WHt-0.9,cz);scene.add(pl);
 const pz=cz+d/2+0.15;const gp=new THREE.Mesh(new THREE.BoxGeometry(w-0.2,1.1,0.03),glass);gp.position.set(cx,0.55+0.4,pz);scene.add(gp);box(w-0.2,0.04,0.05,frameM,cx,1.52,pz,scene,false);
 const zs=tex(512,96,(x)=>{x.fillStyle="rgba(15,20,30,.85)";x.fillRect(0,0,512,96);x.fillStyle=z.color;x.fillRect(0,0,10,96);x.fillStyle="#fff";x.font="700 44px 'IBM Plex Sans Arabic', sans-serif";x.textAlign="center";x.textBaseline="middle";x.direction="rtl";x.fillText(z.name,256,50)});
 const zsm=new THREE.Mesh(new THREE.PlaneGeometry(1.8,0.34),new THREE.MeshBasicMaterial({map:zs,transparent:true}));zsm.position.set(cx,1.3,pz+0.03);scene.add(zsm)});
// screens: UI-like canvas per status
const SCR={};["working","idle","scheduled","blocked"].forEach(s=>{const c={working:"#2f6fdb",idle:"#26303d",scheduled:"#b7791f",blocked:"#b91c1c"}[s];
 SCR[s]=tex(256,150,(x,w,h)=>{x.fillStyle="#0e1420";x.fillRect(0,0,w,h);x.fillStyle=c;x.fillRect(0,0,w,14);x.fillStyle="rgba(255,255,255,.08)";x.fillRect(8,22,60,h-30);
  for(let i=0;i<9;i++){x.fillStyle=i%3?"rgba(200,215,235,.55)":c;x.fillRect(78,24+i*13,40+((i*53)%110),5)}if(s==="working"){x.fillStyle="#ffbe28";x.fillRect(78,h-16,120,6)}})});
// people: seated, realistic proportions; some in thobe + ghutra (local office), others in shirts
const SK=[0xe8b996,0xd49a73,0xb97a52,0xf0c9a8,0xc98e66],HR=[0x1d1410,0x2e2018,0x111111,0x3d2a1e,0x18110c],SH=[0xf5f5f2,0x8fa9c7,0x2c3e5a,0xd8d2c4,0x5d6b78,0xffffff];
const agents=[],clickables=[];
const deskTop=M(0xc9a57a,{roughness:.45}),metal=M(0xe3e5e8,{metalness:.6,roughness:.35}),dark=M(0x1b1e24,{roughness:.5,metalness:.2}),mesh=M(0x23262d,{roughness:.9});
D0.agents.forEach((a,i)=>{
 const z=D0.zones.find(z=>z.id===a.zone)||{color:"#888"};
 const g=new THREE.Group();g.position.set(W(a.x+0.95),0,W(a.y+0.8));scene.add(g);
 // desk: oak top, white A-frame legs, cable tray
 box(2.0,0.05,0.95,deskTop,0,0.76,0,g);[-0.92,0.92].forEach(px=>{box(0.05,0.74,0.05,metal,px,0.37,-0.38,g);box(0.05,0.74,0.05,metal,px,0.37,0.38,g);box(0.05,0.05,0.8,metal,px,0.03,0,g)});box(1.8,0.05,0.05,metal,0,0.68,-0.4,g);
 // monitor on stand, keyboard, mouse, mug
 box(0.22,0.015,0.16,dark,0,0.79,-0.28,g);box(0.04,0.3,0.03,dark,0,0.93,-0.3,g);box(0.82,0.48,0.025,dark,0,1.2,-0.3,g);
 const scr=new THREE.Mesh(new THREE.PlaneGeometry(0.78,0.44),new THREE.MeshBasicMaterial({map:SCR[a.status]||SCR.idle,toneMapped:false}));scr.position.set(0,1.2,-0.286);g.add(scr);
 box(0.44,0.015,0.14,M(0xe6e6e6),0,0.79,0.1,g);box(0.06,0.02,0.1,M(0xe6e6e6),0.32,0.79,0.12,g);
 cyl(0.04,0.035,0.1,M(i%2?0xffffff:0x2c3e5a),-0.7,0.83,0.05,g,12);if(i%4===0){cyl(0.06,0.05,0.1,M(0x9a958d),0.75,0.83,-0.25,g,10);const lf=new THREE.Mesh(new THREE.SphereGeometry(0.09,8,6),M(0x2e6b3f));lf.position.set(0.75,0.95,-0.25);g.add(lf)}
 // ergonomic chair: 5-star base, gas lift, seat, mesh back
 const chair=new THREE.Group();chair.position.set(0,0,0.72);g.add(chair);for(let k=0;k<5;k++){const a2=k/5*Math.PI*2;const leg=box(0.3,0.03,0.04,dark,Math.cos(a2)*0.15,0.06,Math.sin(a2)*0.15,chair);leg.rotation.y=-a2;cyl(0.03,0.03,0.03,dark,Math.cos(a2)*0.3,0.03,Math.sin(a2)*0.3,chair,8)}
 cyl(0.025,0.025,0.36,metal,0,0.25,0,chair,8);box(0.52,0.07,0.5,mesh,0,0.47,0,chair);box(0.48,0.62,0.04,mesh,0,0.85,0.27,chair).rotation.x=-0.1;
 // person
 const thobe=i%5===0||i%5===3;const shirt=thobe?0xf7f6f2:SH[i%SH.length];const cloth=M(shirt,{roughness:.85}),skin=M(SK[i%5],{roughness:.6});
 const p=new THREE.Group();p.position.set(0,0.5,0.66);g.add(p);
 cyl(0.13,0.17,0.24,M(thobe?0xf7f6f2:0x2d3440),0,0.04,-0.12,p).rotation.x=Math.PI/2; // lap
 const torso=cyl(0.17,0.2,0.56,cloth,0,0.36,0,p,18);torso.scale.z=0.72;
 [-1,1].forEach(sd=>{const sh=new THREE.Mesh(new THREE.SphereGeometry(0.09,12,10),cloth);sh.position.set(sd*0.19,0.58,0);p.add(sh)});
 cyl(0.055,0.06,0.09,skin,0,0.69,0,p,12);
 const head=new THREE.Mesh(new THREE.SphereGeometry(0.115,20,16),skin);head.scale.set(0.92,1.08,1);head.position.y=0.82;head.castShadow=true;p.add(head);
 if(thobe){const gh=new THREE.Mesh(new THREE.SphereGeometry(0.13,20,16,0,Math.PI*2,0,Math.PI*0.62),M(0xffffff,{roughness:.9}));gh.position.y=0.84;p.add(gh);
  box(0.26,0.3,0.03,M(0xffffff,{roughness:.9}),0,0.66,0.12,p);const ag=new THREE.Mesh(new THREE.TorusGeometry(0.105,0.016,8,24),M(0x111111));ag.rotation.x=Math.PI/2;ag.position.y=0.9;p.add(ag)}
 else{const hair=new THREE.Mesh(new THREE.SphereGeometry(0.12,20,16,0,Math.PI*2,0,Math.PI*0.5),M(HR[i%5],{roughness:.9}));hair.position.y=0.85;hair.rotation.x=0.25;p.add(hair)}
 const arm=(sd)=>{const ag2=new THREE.Group();ag2.position.set(sd*0.2,0.56,0);p.add(ag2);const up=cyl(0.045,0.04,0.3,cloth,0,-0.13,-0.03,ag2,10);up.rotation.x=0.25;const fo=cyl(0.038,0.034,0.3,thobe?cloth:skin,0,-0.27,-0.2,ag2,10);fo.rotation.x=Math.PI/2.2;return ag2};
 const armL=arm(-1),armR=arm(1);
 // status LED on the monitor (replaces the floating ball)
 const bc=new THREE.Mesh(new THREE.SphereGeometry(0.018,8,6),new THREE.MeshBasicMaterial({color:ST[a.status][1],toneMapped:false}));bc.position.set(0.36,0.98,-0.28);g.add(bc);
 if(a.status==="blocked"){const l=new THREE.PointLight(0xef5350,.5,2.5);l.position.set(0,1.3,0);g.add(l)}
 if(night){const l=new THREE.PointLight(0xa8c6ff,.18,2);l.position.set(0,1.25,0.1);g.add(l)} // monitor glow
 const tg=document.createElement("button");tg.type="button";tg.className="tag3 "+a.status;tg.style.setProperty("--z",z.color);tg.innerHTML=`<span class="d" data-css="background:${ST[a.status][1]}"></span>${a.head?"★ ":""}${E(a.name)}`;tg.setAttribute("aria-label",a.name+": "+a.task);tagsEl.appendChild(tg);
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
function checkSystems(){Promise.all([ping("https://frowdhbazytcmwhrlnmv.supabase.co/rest/v1/"),ping("https://raw.githubusercontent.com/mjuma11m-sys/shno-publisher-site/main/robots.txt")]).then(([sb,gh])=>{SYS.supabase=sb;SYS.github=gh;SRV.down=!(sb&&gh);if(document.getElementById("agent").dataset.server)showServer()})}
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
{const wc=new THREE.Mesh(new THREE.BoxGeometry(7.4,0.02,19.4),new THREE.MeshStandardMaterial({color:new THREE.Color(0x9da3aa).convertSRGBToLinear(),map:cpt,roughness:1}));wc.position.set(14.1,0.011,0);wc.receiveShadow=true;scene.add(wc)}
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
// lounge: L-sofa, coffee table, rug, floor lamp
{const g=new THREE.Group();g.position.set(14.4,0,0.3);scene.add(g);
 const rug=new THREE.Mesh(new THREE.BoxGeometry(4.4,0.02,3.2),M(0xcfc6b6,{roughness:1}));rug.position.set(0,0.025,0);rug.receiveShadow=true;g.add(rug);
 const sof=fabric(0x4b5563);box(3.2,0.42,0.9,sof,0,0.21,-1.1,g);box(3.2,0.5,0.22,sof,0,0.62,-1.5,g);box(0.9,0.42,2.0,sof,-1.6,0.21,-0.2,g);box(0.22,0.5,2.0,sof,-1.95,0.62,-0.2,g);
 [[-0.8,-1.0],[0.3,-1.0],[-1.55,0.3]].forEach(([px,pz])=>box(0.5,0.3,0.15,fabric(0xd9a441),px,0.6,pz,g));
 box(1.4,0.06,0.8,walnut,0.3,0.42,0.3,g);[[-0.3,0],[0.9,0]].forEach(([px])=>box(0.06,0.4,0.6,dark,px,0.2,0.3,g));box(0.3,0.04,0.22,M(0xf2efe9),0.4,0.47,0.25,g);
 cyl(0.15,0.2,0.04,dark,1.9,0.02,-1.4,g);cyl(0.015,0.015,1.6,dark,1.9,0.82,-1.4,g);cyl(0.22,0.26,0.3,new THREE.MeshStandardMaterial({color:0xf7f1e3,emissive:new THREE.Color(0xffe6b0),emissiveIntensity:0.6}),1.9,1.7,-1.4,g);
 const fl=new THREE.PointLight(0xffe0b0,night?0.6:0.25,4,2);fl.position.set(1.9,1.6,-1.2);g.add(fl);plant(16.9,-1.4,1.1)}
// ===== company logo (Salfa Studio): drawn in code, same as assets/icon-512.png =====
function logoTex(sz){return tex(sz,sz,(x,w)=>{const r=w*0.22;x.fillStyle="#1d2540";x.beginPath();x.moveTo(r,0);x.arcTo(w,0,w,w,r);x.arcTo(w,w,0,w,r);x.arcTo(0,w,0,0,r);x.arcTo(0,0,w,0,r);x.fill();
 const cx=w*0.5,cy=w*0.42,R=w*0.27;x.fillStyle="#FFC21C";x.beginPath();x.arc(cx,cy,R,0,Math.PI*2);x.fill();x.beginPath();x.moveTo(cx-R*0.75,cy+R*0.45);x.lineTo(cx-R*0.95,cy+R*1.25);x.lineTo(cx-R*0.15,cy+R*0.92);x.fill();
 x.fillStyle="#1d2540";x.font=`900 ${Math.round(w*0.3)}px Tajawal,'IBM Plex Sans Arabic',sans-serif`;x.textAlign="center";x.textBaseline="middle";x.fillText("؟",cx,cy+w*0.01);
 x.fillStyle="#ffffff";x.font=`800 ${Math.round(w*0.15)}px Tajawal,'IBM Plex Sans Arabic',sans-serif`;x.direction="rtl";x.fillText("سالفة",cx,w*0.86)})}
const LOGO=logoTex(512);
// 1) lit plaque on the slat wall, next to the studio name
{const pl=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.7),new THREE.MeshBasicMaterial({map:LOGO,transparent:true,toneMapped:false}));pl.rotation.y=Math.PI/2;pl.position.set(-HALF+0.22,2.55,-7.6);scene.add(pl);
 box(0.06,1.86,1.86,M(0x0e1220,{metalness:.4,roughness:.3}),-HALF+0.17,2.55,-7.6,scene,false);const gl=new THREE.PointLight(0xffc21c,0.5,3,2);gl.position.set(-HALF+0.9,2.55,-7.6);scene.add(gl)}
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
const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
function deskWorld(r,dz){return new THREE.Vector3(r.g.position.x+0.9,0,r.g.position.z+dz)}
// behaviour: each person picks a realistic action from time to time, depending on status
function plan(r,t){const s=r.a.status,R=Math.random();
 if(s==="working"){r.act=R<0.55?{k:"type",d:6+Math.random()*8}:R<0.75?{k:"mouse",d:3+Math.random()*4}:R<0.87?{k:"look",d:2.5+Math.random()*2,dir:Math.random()<.5?-1:1}:R<0.95?{k:"stretch",d:3}:{k:"coffee",d:0}}
 else if(s==="blocked"){r.act=R<0.6?{k:"headhands",d:4+Math.random()*3}:{k:"look",d:3,dir:1}}
 else if(s==="scheduled"){r.act=R<0.6?{k:"read",d:6+Math.random()*5}:R<0.85?{k:"swivel",d:4}:{k:"coffee",d:0}}
 else{r.act=R<0.45?{k:"swivel",d:5}:R<0.75?{k:"lean",d:6}:{k:"coffee",d:0}}
 if(r.act.k==="coffee"&&Math.random()<0.3)r.act.dest="print";if(r.act.k==="coffee"&&r.a.head&&Math.random()<0.35)r.act.dest="meet";
 r.act.t0=t;if(r.act.k==="coffee"){const a=deskWorld(r,0.95),b=r.act.dest==="print"?new THREE.Vector3(PRN.x-0.6,0,PRN.z+(Math.random()-.5)*0.4):r.act.dest==="meet"?new THREE.Vector3(MR.x-1.5+Math.floor(Math.random()*4),0,MR.z+(Math.random()<.5?1.15:-1.15)):new THREE.Vector3(CAFE.x+(Math.random()-.5)*1.4,0,CAFE.z+0.9);
  const len=a.distanceTo(b);r.act.path=[a,b];r.act.walk=len/1.15;r.act.d=r.act.walk*2+5+Math.random()*4}}
function seated(r,on){r.p.visible=on;r.st.visible=!on}
function animPerson(r,t){if(RM)return;if(!r.act||t-r.act.t0>r.act.d){if(r.act&&r.act.k==="coffee"){seated(r,true);r.st.userData.cup.visible=false}plan(r,t)}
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
let theta=Math.PI/4,phi=0.95,rad=36,target=new THREE.Vector3(3.5,0.5,0.5),auto=!RM,dragging=false,lx=0,ly=0,tour=false,tourT=0;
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
 R.innerHTML='<h3 data-css="margin:0;font-size:1rem">كل الموظفين حسب المكتب</h3>'+D.zones.map(z=>`<div><h4><i data-css="background:${E(z.color)}"></i>${E(z.name)}</h4><div class="rw">${D.agents.filter(a=>a.zone===z.id).map(a=>`<button type="button" data-id="${E(a.id)}">${a.head?"★ ":""}${E(a.name)}</button>`).join("")}</div></div>`).join("");
 R.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{const rec=agents.find(r=>r.a.id===b.dataset.id);if(!rec)return;R.querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b?"true":"false"));select(rec);document.getElementById("agent").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"nearest"})}))}
function select(rec){delete document.getElementById("agent").dataset.server;selected=rec;agents.forEach(r=>r.tg.classList.toggle("sel",r===rec));show(rec.a,window.OFFICE);target.set(rec.g.position.x,0.8,rec.g.position.z);rad=Math.min(rad,22);auto=false}
{const nb=document.getElementById("names");stage.classList.add("notags");nb.addEventListener("click",()=>{const on=stage.classList.toggle("notags");nb.setAttribute("aria-pressed",on?"false":"true")})}
document.getElementById("tour").addEventListener("click",()=>{tour=true;auto=false;tourT=0});
// toasts from real feed (no invented events)
let ti=0;function toast(){const f=window.OFFICE.feed;if(!f.length)return;const it=f[ti%f.length];ti++;const d=document.createElement("div");d.textContent="📅 "+it.t.slice(5,10).split("-").reverse().join("/")+" · "+it.text;toastEl.prepend(d);while(toastEl.children.length>1)toastEl.lastChild.remove()}
if(!RM){toast();setInterval(toast,6000)}
function resize(){const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(!selected)rad=cam.aspect<1?Math.min(60,36/Math.max(.55,cam.aspect)):36}
window.addEventListener("resize",resize);resize();
const v=new THREE.Vector3();const clk=new THREE.Clock();
function frame(){const t=clk.getElapsedTime();
 if(auto)theta+=0.0012;
 if(tour){const st=RM?0.004:0.0035;tourT+=st;const r=agents[Math.floor(tourT)%agents.length];const goal=new THREE.Vector3(r.g.position.x,0.8,r.g.position.z);
  if(RM){target.copy(goal);rad=20}else{target.lerp(goal,0.04);rad+=(20-rad)*0.03;theta+=0.003}
  if(Math.floor(tourT)!==Math.floor(tourT-st))select(r),tour=true}
 placeCam();
 SRV.leds.forEach(l=>{if(SRV.down!==SRV._d){l.m.material=SRV.down?(SRV.red||(SRV.red=new THREE.MeshBasicMaterial({color:0xff3b3b,toneMapped:false}))):(l.m.userData.m0||l.m.material)}if(!l.m.userData.m0&&!SRV.down)l.m.userData.m0=l.m.material;if(!RM)l.m.visible=SRV.down?true:Math.sin(t*l.sp+l.ph)>-0.6});if(SRV.pl){SRV.pl.color.set(SRV.down?0xff2020:0x3aa0ff);SRV.pl.intensity=SRV.down?1.2+0.6*Math.sin(t*4):0.45}SRV._d=SRV.down;
 agents.forEach(r=>{animPerson(r,t);if(!RM)r.bc.scale.setScalar(1+0.35*Math.max(0,Math.sin(t*3+r.phase)));
  (r.st&&r.st.visible?v.set(r.st.position.x,2.0,r.st.position.z):v.set(r.g.position.x,1.75,r.g.position.z+0.6)).project(cam);const x=(v.x+1)/2*stage.clientWidth,y=(1-v.y)/2*stage.clientHeight;
  r.tg.style.left=x+"px";r.tg.style.top=y+"px";r.tg.style.opacity=v.z<1?1:0;r.tg.style.zIndex=Math.round((1-v.z)*1000)});
 if(chromeRec&&chromeRec.a.status==="working"&&!RM){const u=(t*0.04)%1;const p=curve.getPointAt(u),q=curve.getPointAt((u+0.01)%1);walker.position.copy(p);walker.lookAt(q.x,0,q.z);walker.position.y=Math.abs(Math.sin(t*8))*0.03;walker.visible=true}else walker.visible=false;
 renderer.render(scene,cam);if(!document.hidden)requestAnimationFrame(frame);else paused=true}
let paused=false;document.addEventListener("visibilitychange",()=>{if(!document.hidden&&paused){paused=false;requestAnimationFrame(frame)}});
frame();
fetch("data/office.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(d=>{if(d){window.OFFICE=FLOORF(d);panels(window.OFFICE)}}).catch(()=>{});
})();
