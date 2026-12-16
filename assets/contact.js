(function(){
const $=id=>document.getElementById(id);
const RPC="https://frowdhbazytcmwhrlnmv.supabase.co/rest/v1/rpc/salfa_submit_contact",KEY="sb_publishable_-ZhbJ86HAd40XTHqx1iWcg_088ibnla";
$("ms").addEventListener("input",()=>{$("cnt").textContent=$("ms").value.length+" / 1400"});
$("cf").addEventListener("submit",async e=>{e.preventDefault();const o=$("out");o.className="msg";
 const n=$("nm").value.trim(),c=$("co").value.trim(),m=$("ms").value.trim();
 if(!n||c.length<3||m.length<5){o.className="msg err";o.textContent="عبّ الاسم ووسيلة التواصل والرسالة (5 أحرف على الأقل).";return}
 $("sb").disabled=true;o.textContent="يرسل…";
 try{const r=await fetch(RPC,{method:"POST",headers:{"Content-Type":"application/json",apikey:KEY,Authorization:"Bearer "+KEY},body:JSON.stringify({p_name:n,p_contact:c,p_message:"["+$("kind").value+"] "+m})});
  const j=await r.json().catch(()=>({}));
  if(r.ok&&j.ok){o.className="msg ok";o.textContent="وصلت رسالتك، شكراً. نرد عليك قريب.";$("cf").reset();$("cnt").textContent="0 / 1400"}
  else{o.className="msg err";o.textContent=j.error==="rate_limited"?"أرسلت رسائل كثير بساعة وحدة، جرّب بعد شوي.":"ما انرسلت، تأكد من الخانات وجرّب مرة ثانية."}}
 catch(x){o.className="msg err";o.textContent="ما انرسلت، تأكد من الاتصال وجرّب مرة ثانية."}
 $("sb").disabled=false});
})();

try{if(new URLSearchParams(location.search).get("kind")==="ad")document.getElementById("kind").value="إعلان أو رعاية"}catch(e){}
