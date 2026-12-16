(function(){
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const API="https://frowdhbazytcmwhrlnmv.supabase.co/rest/v1/rpc/",KEY="sb_publishable_-ZhbJ86HAd40XTHqx1iWcg_088ibnla";
const rpc=(fn,body)=>fetch(API+fn,{method:"POST",headers:{"Content-Type":"application/json",apikey:KEY,Authorization:"Bearer "+KEY},body:JSON.stringify(body||{})}).then(async r=>{const j=await r.json().catch(()=>null);if(!r.ok)throw new Error((j&&j.message)||r.status);return j});
const ST={planned:"بنسويها",done:"انتشرت ✓"};
let voted={};try{voted=JSON.parse(localStorage.getItem("salfa_votes")||"{}")}catch(e){}
let I=[],sort="votes";
function render(){const a=I.slice().sort(sort==="new"?(x,y)=>y.created_at.localeCompare(x.created_at):(x,y)=>(x.status==="done")-(y.status==="done")||y.votes-x.votes);
 $("cnt").textContent=a.length?a.length+" فكرة":"";
 $("list").innerHTML=a.length?a.map(x=>{const v=!!voted[x.id],closed=x.status==="done";return`<li class="idea"><button class="vote" type="button" data-id="${esc(x.id)}" aria-pressed="${v}" ${closed||v?"disabled":""} aria-label="صوّت للفكرة: ${esc(x.title)}، ${esc(x.votes)} صوت"><b>${esc(x.votes)}</b><span>${v?"صوّتت":"صوّت"}</span></button><div><h3>${esc(x.title)}${ST[x.status]?`<span class="badge ${esc(x.status)}">${esc(ST[x.status])}</span>`:""}</h3>${x.details?`<p>${esc(x.details)}</p>`:""}</div></li>`}).join(""):'<li class="hint">ما في أفكار منشورة للحين. كن أول واحد يقترح!</li>'}
function load(){rpc("salfa_list_ideas").then(j=>{I=j||[];render()}).catch(()=>{$("cnt").textContent="ما قدرنا نجيب الأفكار، حدّث الصفحة."})}
$("list").addEventListener("click",async e=>{const b=e.target.closest(".vote");if(!b||b.disabled)return;b.disabled=true;
 try{const j=await rpc("salfa_vote_idea",{p_id:b.dataset.id});if(j&&j.ok){voted[b.dataset.id]=1;try{localStorage.setItem("salfa_votes",JSON.stringify(voted))}catch(x){}const it=I.find(x=>x.id===b.dataset.id);if(it)it.votes=j.votes;render()}else b.disabled=false}catch(x){b.disabled=false}});
document.querySelectorAll(".tabs2 button").forEach(b=>b.addEventListener("click",()=>{sort=b.dataset.s;document.querySelectorAll(".tabs2 button").forEach(x=>x.setAttribute("aria-pressed",x===b));render()}));
$("tt").addEventListener("input",()=>{$("tc").textContent=$("tt").value.length+" / 120"});
$("nf").addEventListener("submit",async e=>{e.preventDefault();const o=$("out"),t=$("tt").value.trim();o.className="msg";
 if(t.length<5){o.className="msg err";o.textContent="اكتب الموضوع (5 أحرف على الأقل).";return}
 $("sb").disabled=true;o.textContent="يرسل…";
 try{const j=await rpc("salfa_submit_idea",{p_title:t,p_details:$("dt").value.trim()});
  if(j&&j.ok){o.className="msg ok";o.textContent="وصلت فكرتك، شكراً! بتطلع بالقائمة بعد المراجعة.";$("nf").reset();$("tc").textContent="0 / 120"}
  else{o.className="msg err";o.textContent=j&&j.error==="rate_limited"?"أرسلت أفكار كثير بساعة وحدة، جرّب بعد شوي.":"ما انرسلت، تأكد من الخانات."}}
 catch(x){o.className="msg err";o.textContent="ما انرسلت، تأكد من الاتصال وجرّب مرة ثانية."}
 $("sb").disabled=false});
load();
})();
