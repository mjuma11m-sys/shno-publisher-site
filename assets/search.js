(function(){
let I=[];const q=document.getElementById("q"),R=document.getElementById("sr"),C=document.getElementById("sc");
const N=s=>(s||"").replace(/[ً-ٰٟـ]/g,"").replace(/[إأآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي").toLowerCase();
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function snip(txt,w){const n=N(txt);const i=n.indexOf(w);if(i<0)return"";const a=Math.max(0,i-60),b=Math.min(txt.length,i+w.length+90);return(a?"…":"")+esc(txt.slice(a,i))+"<mark>"+esc(txt.slice(i,i+w.length))+"</mark>"+esc(txt.slice(i+w.length,b))+(b<txt.length?"…":"")}
function run(){const words=N(q.value.trim()).split(/\s+/).filter(Boolean);
 try{history.replaceState(null,"",q.value.trim()?"#"+encodeURIComponent(q.value.trim()):location.pathname)}catch(e){}
 if(!words.length){R.innerHTML="";C.textContent="";return}
 const hits=I.map(d=>{const f=[d.t,d.s,d.c,d.x].map(N);if(!words.every(w=>f.some(x=>x.includes(w))))return null;
  const sc=words.reduce((a,w)=>a+(f[0].includes(w)?5:0)+(f[1].includes(w)?3:0)+(f[2].includes(w)?2:0)+(f[3].includes(w)?1:0),d.k==="حلقة"?3:0);return{d,sc}}).filter(Boolean).sort((a,b)=>b.sc-a.sc);
 C.textContent=hits.length?hits.length+" نتيجة":"ما لقينا شي. جرّب كلمة ثانية.";
 R.innerHTML=hits.slice(0,30).map(({d})=>{const w=words[0];const sn=snip(d.s,w)||snip(d.c,w)||snip(d.x,w)||esc(d.s.slice(0,140));const ext=d.u.startsWith("http");
  return`<li><a href="${d.u}"${ext?' target="_blank" rel="noopener"':""}><small>${d.k}</small><b>${esc(d.t)}</b>${sn?`<p>${sn}</p>`:""}</a></li>`}).join("")}
q.addEventListener("input",run);
fetch("data/search.json").then(r=>r.json()).then(j=>{I=j;const h=location.hash.slice(1);if(h){try{q.value=decodeURIComponent(h)}catch(e){}}run()}).catch(()=>{C.textContent="البحث ما اشتغل، حدّث الصفحة."});
document.getElementById("sf").addEventListener("submit",e=>e.preventDefault());
})();
