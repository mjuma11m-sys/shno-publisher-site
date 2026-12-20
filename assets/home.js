/* DW-167 round 2: viewer value on the home page. «سالفة اليوم» (one published short a day, same for everyone that day)
   and «جديد من آخر زيارة» (episodes + shorts newer than this browser's last visit). No inline styles (CSP). */
(function(){
  var box=document.getElementById("hx");if(!box)return;
  function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
  var last=null;try{last=localStorage.getItem("salfa_last_visit")}catch(e){}
  function get(u){return fetch(u,{cache:"no-store"}).then(function(r){return r.ok?r.json():[]}).catch(function(){return[]})}
  Promise.all([get("data/shorts.json"),get("data/episodes.json")]).then(function(a){
    var sh=a[0]||[],ep=a[1]||[];if(!sh.length)return;
    var pool=sh.filter(function(x){return/\d/.test(x.title||"")});if(!pool.length)pool=sh;
    var d=new Date(),day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
    var s=pool[day%pool.length];
    var html='<div class="hx-card"><span class="hx-tag">سالفة اليوم</span><a class="hx-title" href="https://youtube.com/shorts/'+esc(s.id)+'" target="_blank" rel="noopener">'+esc(s.title)+'</a>'+
      '<span class="hx-sub">سالفة جديدة كل يوم من '+sh.length+' شورت</span></div>';
    if(last){var n=ep.concat(sh).filter(function(x){return(x.published||"")>last}).length;
      if(n)html+='<a class="hx-new" href="episodes.html">جديد من آخر زيارة: '+n+' ←</a>'}
    box.innerHTML=html;box.hidden=false});
  try{localStorage.setItem("salfa_last_visit",new Date().toISOString())}catch(e){}
})();
