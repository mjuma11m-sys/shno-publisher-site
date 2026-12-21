/* DW-159 م3 — محرر الكفر: 3 قوالب بهوية القناة، كله داخل المتصفح (ما ينرفع شي). */
(()=>{"use strict";
const $=id=>document.getElementById(id);if(!$("cvC"))return;
const NAVY="#0C1422",AMB="#ffbe28",FT='"Tajawal","IBM Plex Sans Arabic","Plex Fallback",sans-serif';
const S={k:"num",f:"h",a:null,b:null};
const cv=$("cvC"),x=cv.getContext("2d");
let fs=0;
function warn(t){$("cvW").textContent=t}
function load(inp,key){const f=inp.files&&inp.files[0];if(!f)return;if(!/^image\//.test(f.type)){warn("الملف مو صورة");return}
 const u=URL.createObjectURL(f),im=new Image();im.onload=()=>{S[key]=im;draw()};im.onerror=()=>warn("ما قدرت أفتح الصورة");im.src=u}
function cover(im,X,Y,W,H){if(!im){x.fillStyle="#1b2a44";x.fillRect(X,Y,W,H);x.fillStyle="#7d8bab";x.font=`700 ${Math.round(H/14)}px ${FT}`;x.textAlign="center";x.fillText("ارفع صورة حقيقية للموضوع",X+W/2,Y+H/2);return}
 const r=Math.max(W/im.width,H/im.height),w=im.width*r,h=im.height*r;x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();x.drawImage(im,X+(W-w)/2,Y+(H-h)/2,w,h);x.restore()}
function fitT(t,max,w){let s=max;x.font=`900 ${s}px ${FT}`;while(x.measureText(t).width>w&&s>24){s-=4;x.font=`900 ${s}px ${FT}`}fs=s;return t}
function txt(t,X,Y,s,c){x.font=`900 ${s}px ${FT}`;x.lineJoin="round";x.lineWidth=Math.round(s/7);x.strokeStyle=NAVY;x.strokeText(t,X,Y);x.fillStyle=c;x.fillText(t,X,Y)}
function pill(t,R,Y,maxW,s){fitT(t,s,maxW-40);s=fs;const w=x.measureText(t).width+40,h=s*1.35;x.fillStyle=AMB;x.beginPath();x.roundRect(R-w,Y-h*0.8,w,h,h*0.2);x.fill();x.fillStyle=NAVY;x.textAlign="right";x.fillText(t,R-20,Y+h*0.05)}
function brand(W,u){x.textAlign="right";x.font=`700 ${Math.round(u*0.5)}px ${FT}`;x.fillStyle="#fff";x.fillText("شنو السالفة؟",W-u*0.6,u*0.95);x.fillStyle=AMB;x.fillRect(W-u*0.35,u*0.45,u*0.1,u*0.6)}
function check(A){const n=A.split(/\s+/).filter(Boolean).length,m=[];
 if(!S.a)m.push("ما فيه صورة: الكفر يحتاج صورة حقيقية للموضوع.");if(S.k==="vs"&&!S.b)m.push("قالب قبل ↔ بعد يحتاج صورتين.");
 if(n>4)m.push(`النص الكبير ${n} كلمات، الأحسن 4 أو أقل.`);warn(m.length?m.join(" · "):"✅ جاهز")}
function draw(){const V=S.f==="v",W=V?1080:1280,H=V?1920:720,u=V?90:64;cv.width=W;cv.height=H;x.direction="rtl";
 const A=$("cvA").value.trim(),B=$("cvB").value.trim();x.fillStyle=NAVY;x.fillRect(0,0,W,H);
 if(S.k==="vs"){const half=V?H/2:W/2;
  if(V){cover(S.a,0,0,W,half);cover(S.b,0,half,W,half);x.fillStyle=AMB;x.fillRect(0,half-8,W,16)}
  else{cover(S.a,half,0,half,H);cover(S.b,0,0,half,H);x.fillStyle=AMB;x.fillRect(half-8,0,16,H)}
  x.textAlign="center";const s=u*1.3;
  if(V){txt(fitT(A,s,W*0.9),W/2,half-u*0.6,fs,"#fff");txt(fitT(B,s,W*0.9),W/2,H-u*1.4,fs,AMB)}
  else{txt(fitT(A,s,half*0.9),half*1.5,H-u*0.9,fs,"#fff");txt(fitT(B,s,half*0.9),half*0.5,H-u*0.9,fs,AMB)}}
 else{cover(S.a,0,0,W,H);
  const g=V?x.createLinearGradient(0,H*0.35,0,H):x.createLinearGradient(W*0.25,0,W,0);g.addColorStop(0,"rgba(12,20,34,0)");g.addColorStop(1,"rgba(12,20,34,.88)");x.fillStyle=g;x.fillRect(0,0,W,H);
  const R=W-u*0.7,maxW=V?W-u*1.4:W*0.55;
  if(S.k==="q"){x.font=`900 ${V?u*5:u*4.2}px ${FT}`;x.fillStyle=AMB;x.textAlign="left";x.fillText("؟",u*0.5,V?H*0.42:H*0.62)}
  x.textAlign="right";const yA=V?H*0.68:H*0.52;txt(fitT(A,V?u*2.2:u*2.4,maxW),R,yA,fs,"#fff");
  if(B)pill(B,R,yA+u*1.5,maxW,Math.round(u*0.95))}
 brand(W,u);check(A)}
function pick(btns,attr,key){btns.forEach(b=>b.addEventListener("click",()=>{btns.forEach(o=>o.setAttribute("aria-pressed",String(o===b)));S[key]=b.dataset[attr];$("cvI2w").hidden=S.k!=="vs";draw()}))}
pick([...document.querySelectorAll("#cvT button")],"k","k");pick([$("cvH"),$("cvV")],"f","f");
$("cvI").addEventListener("change",e=>load(e.target,"a"));$("cvI2").addEventListener("change",e=>load(e.target,"b"));
["cvA","cvB"].forEach(i=>$(i).addEventListener("input",draw));
$("cvD").addEventListener("click",()=>{cv.toBlob(b=>{if(!b)return;const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=`cover-${S.k}-${S.f==="v"?"9x16":"16x9"}.png`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},"image/png")});
(document.fonts?document.fonts.load('900 40px "Tajawal"'):Promise.resolve()).then(draw,draw);
})();
