(function(){
let I=[];const q=document.getElementById("q"),R=document.getElementById("sr"),C=document.getElementById("sc");
const N=s=>(s||"").replace(/[ً-ٰٟـ]/g,"").replace(/[إأآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي").toLowerCase();
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function snip(txt,w){const n=N(txt);const i=n.indexOf(w);if(i<0)return"";const a=Math.max(0,i-60),b=Math.min(txt.length,i+w.length+90);return(a?"…":"")+esc(txt.slice(a,i))+"<mark>"+esc(txt.slice(i,i+w.length))+"</mark>"+esc(txt.slice(i+w.length,b))+(b<txt.length?"…":"")}
let SUG=null;
function sug(){if(SUG)return SUG;const g=u=>fetch(u).then(r=>r.json()).catch(()=>[]);const top=(a,n)=>(Array.isArray(a)?a:[]).filter(x=>x&&x.id&&x.title).sort((a,b)=>String(b.published).localeCompare(String(a.published))).slice(0,n);
 SUG=Promise.all([g("data/episodes.json"),g("data/shorts.json")]).then(([e,s])=>({e:top(e,4),s:top(s,4)}));return SUG}
function sugHtml(g){const row=(p,x,k)=>`<li><a href="${p}-${encodeURIComponent(x.id)}.html"><small>${esc(k)}</small><b>${esc(x.title)}</b></a></li>`;
 return(g.e.length?`<li class="sgh"><h2>آخر الحلقات</h2></li>`+g.e.map(x=>row("episode",x,"حلقة")).join(""):"")+(g.s.length?`<li class="sgh"><h2>آخر الشورتس</h2></li>`+g.s.map(x=>row("short",x,"شورت")).join(""):"")}
function run(){const words=N(q.value.trim()).split(/\s+/).filter(Boolean);
 try{history.replaceState(null,"",q.value.trim()?"#"+encodeURIComponent(q.value.trim()):location.pathname)}catch(e){}
 if(!words.length){R.innerHTML="";C.textContent="";return}
 const cur=q.value;
 const hits=I.map(d=>{const f=[d.t,d.s,d.c,d.x].map(N);if(!words.every(w=>f.some(x=>x.includes(w))))return null;
  const sc=words.reduce((a,w)=>a+(f[0].includes(w)?5:0)+(f[1].includes(w)?3:0)+(f[2].includes(w)?2:0)+(f[3].includes(w)?1:0),d.k==="حلقة"?3:0);return{d,sc}}).filter(Boolean).sort((a,b)=>b.sc-a.sc);
 C.textContent=hits.length?hits.length+" نتيجة":"ما لقينا شي. جرّب كلمة ثانية، أو شوف هذي:";
 if(!hits.length){R.innerHTML="";sug().then(g=>{if(q.value===cur&&!R.children.length)R.innerHTML=sugHtml(g)});return}
 R.innerHTML=hits.slice(0,30).map(({d})=>{const w=words[0];const sn=snip(d.s,w)||snip(d.c,w)||snip(d.x,w)||esc(d.s.slice(0,140));const ext=/^https:\/\//i.test(d.u),ok=ext||!/^[a-z][a-z0-9+.-]*:/i.test(d.u);
  return`<li><a href="${ok?esc(d.u):"#"}"${ext?' target="_blank" rel="noopener"':""}><small>${esc(d.k)}</small><b>${esc(d.t)}</b>${sn?`<p>${sn}</p>`:""}</a>${chs(d,words)}</li>`}).join("")}
q.addEventListener("input",run);
/* up to 3 chapters whose title has a searched word (most words first), each opening the episode at its second */
function chs(d,words){if(!Array.isArray(d.ch)||!/^episode-[\w-]+\.html$/.test(d.u))return"";
 const long=words.filter(w=>w.length>2),n=c=>(long.length?long:words).filter(w=>N(c[1]).includes(w)).length;
 const m=d.ch.map(c=>[c[0],c[1],n(c)]).filter(c=>c[2]).sort((a,b)=>b[2]-a[2]||a[0]-b[0]);
 if(!m.length)return"";const t=s=>Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
 return`<ul class="shc" aria-label="فصول من الحلقة">${m.slice(0,3).map(c=>`<li><a href="${d.u}?t=${+c[0]}"><bdi dir="ltr">${t(+c[0])}</bdi><span>${esc(c[1])}</span></a></li>`).join("")}</ul>`}
fetch("data/search.json").then(r=>r.json()).then(j=>{I=j;const h=location.hash.slice(1);if(h){try{q.value=decodeURIComponent(h)}catch(e){}}else{try{q.value=new URLSearchParams(location.search).get("q")||""}catch(e){}}run()}).catch(()=>{C.textContent="البحث ما اشتغل، حدّث الصفحة."});
document.getElementById("sf").addEventListener("submit",e=>e.preventDefault());
})();
