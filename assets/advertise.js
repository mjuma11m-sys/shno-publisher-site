(function(){let LIVE=false;const esc=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));const fmt=n=>esc(Number(n).toLocaleString("en-US")),$=id=>document.getElementById(id);
 fetch("data/public-stats.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(d=>{if(!d)return;
  if(!LIVE){$("a-subs").textContent=fmt(d.channel.subscribers);$("a-views").textContent=fmt(d.channel.views)}
  const best=(d.videos||[]).reduce((a,v)=>v.views>a?v.views:a,0);$("a-best").textContent=fmt(best);
  $("a-top").innerHTML=(d.topics||[]).filter(t=>t.views>100).slice(0,4).map(t=>`<li>${esc(t.name)}: ${fmt(t.views)} مشاهدة بيوتيوب من ${fmt(t.n)} فيديو</li>`).join("");
  if(d.tiktok&&d.tiktok.views){$("a-tt").textContent=fmt(d.tiktok.views);const top=[...d.tiktok.rows].sort((a,b)=>b.views-a.views)[0];
   if(top){const li=document.createElement("li");li.textContent=`أعلى شورت بتيك توك: «${top.text}» ${fmt(top.views)} مشاهدة`;$("a-top").prepend(li)}}}).catch(()=>{});
 fetch("https://frowdhbazytcmwhrlnmv.supabase.co/functions/v1/salfa-live",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(d=>{if(!d||!d.youtube)return;LIVE=true;
  $("a-subs").textContent=fmt(d.youtube.subs);$("a-views").textContent=fmt(d.youtube.views);
  $("a-at").innerHTML=`مباشر من يوتيوب (${esc(new Date(d.at).toLocaleTimeString("ar-BH",{hour:"2-digit",minute:"2-digit"}))}). التفاصيل الكاملة في <a href="dashboard.html">لوحة التحكم</a>.`}).catch(()=>{});
})();
