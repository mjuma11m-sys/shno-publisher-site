/* DW-167: internal data comes from the salfa-private edge function (owner + team emails only), not from public files.
   window.SALFA_FETCH(name) -> Promise of a Response-like {ok, status, json(), text()}.
   On a page whose <script src="assets/private.js" data-need="a.js b.json"> lists files, the page's own scripts are
   written as <script type="text/salfa-after" data-src="..."> and run only after the data loaded; else a lock card shows. */
(function(){
  var FN="https://frowdhbazytcmwhrlnmv.supabase.co/functions/v1/salfa-private";
  function token(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k)){var s=JSON.parse(localStorage.getItem(k)||"{}");return s.access_token||(s.currentSession&&s.currentSession.access_token)||null}}}catch(e){}return null}
  function res(ok,status,txt){return{ok:ok,status:status,text:function(){return Promise.resolve(txt)},json:function(){return Promise.resolve(txt?JSON.parse(txt):null)}}}
  window.SALFA_FETCH=function(name){var t=token();if(!t)return Promise.resolve(res(false,401,""));
    return fetch(FN,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+t},body:JSON.stringify({action:"get",name:name}),cache:"no-store"})
      .then(function(r){return r.json().then(function(j){return r.ok&&j&&typeof j.body==="string"?res(true,200,j.body):res(false,r.status,"")})})
      .catch(function(){return res(false,0,"")})};
  var me=document.currentScript,need=(me&&me.dataset.need||"").split(/\s+/).filter(Boolean);
  if(!need.length)return;
  function lock(msg){var m=document.querySelector("main")||document.body,d=document.createElement("section");d.className="lockcard";
    d.innerHTML='<h2>هالصفحة لفريق القناة</h2><p></p><a class="btn" href="studio.html">دخول</a>';d.querySelector("p").textContent=msg;
    m.insertBefore(d,m.firstChild);Array.prototype.forEach.call(document.querySelectorAll("[data-private]"),function(x){x.hidden=true})}
  function run(){Array.prototype.forEach.call(document.querySelectorAll('script[type="text/salfa-after"]'),function(o){var s=document.createElement("script");s.src=o.dataset.src;s.async=false;document.body.appendChild(s)})}
  Promise.all(need.map(function(n){return window.SALFA_FETCH(n).then(function(r){return r.ok?r.text().then(function(t){return[n,t]}):Promise.reject(r.status)})}))
    .then(function(all){all.forEach(function(p){var m=/^\s*window\.(\w+)\s*=\s*([\s\S]*?);?\s*$/.exec(p[1]);if(m)window[m[1]]=JSON.parse(m[2])});run()})
    .catch(function(st){lock(st===401?"سجّل دخول بإيميل المالك أو إيميل مضاف لقائمة الفريق.":"ما قدرنا نجيب البيانات. جرّب بعد شوي.")});
})();
