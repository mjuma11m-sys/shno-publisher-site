(function(){
var list=document.querySelector("ol.srcs");if(!list)return;
var corr=document.getElementById("corrections"),lead=list.previousElementSibling;
var nav=document.createElement("nav");nav.className="toc";nav.setAttribute("aria-label","فهرس الصفحة");
nav.innerHTML='<a href="#srcs-list">أرقام الشورتس ومصادرها</a><a href="#corrections">التصحيحات والتوضيحات</a><a href="episodes.html">الحلقات الطويلة</a>';
var inp=document.createElement("input");inp.type="search";inp.className="sfilter";inp.placeholder="ابحث بالأرقام أو المصادر أو عنوان الشورت";inp.setAttribute("aria-label","فلترة المصادر");
list.id="srcs-list";list.before(nav,inp);
var rows=[].slice.call(list.querySelectorAll(".srow")),msg=document.createElement("p");msg.className="lead";msg.hidden=true;msg.textContent="ما لقينا شي. جرّب كلمة ثانية.";list.after(msg);
inp.addEventListener("input",function(){var q=inp.value.trim().toLowerCase(),n=0;rows.forEach(function(r){var ok=!q||r.textContent.toLowerCase().indexOf(q)>-1;r.hidden=!ok;if(ok)n++});msg.hidden=n>0});
})();
/* DW-167 r3: share one number with its sources (Web Share, else copy link) + deep link #n-<id> / ?q= */
(function(){
  var list=document.getElementById("srcs-list");if(!list)return;
  var inp=document.querySelector("input.sfilter");
  list.addEventListener("click",function(e){var b=e.target.closest(".sshare");if(!b)return;
    var row=b.closest(".srow"),u=new URL(b.getAttribute("data-u"),location.href).href,
        t=(row.querySelector(".sc")||{}).textContent||"";
    var txt=t+" — المصادر: "+[].map.call(row.querySelectorAll(".sl a"),function(a){return a.textContent}).join("، ");
    var CP=window.Capacitor&&window.Capacitor.Plugins;if(CP&&CP.Share){CP.Share.share({title:"شنو السالفة؟",text:txt,url:u}).catch(function(){});return}
    if(navigator.share){navigator.share({title:"شنو السالفة؟",text:txt,url:u}).catch(function(){});return}
    var done=function(){b.textContent="اننسخ ✓";setTimeout(function(){b.textContent="شارك ↗"},1800)};
    if(navigator.clipboard)navigator.clipboard.writeText(txt+"\n"+u).then(done,function(){});});
  var q=new URLSearchParams(location.search).get("q");
  if(q&&inp){inp.value=q;inp.dispatchEvent(new Event("input"))}
  var h=location.hash;if(/^#n-/.test(h)){var r=document.getElementById(h.slice(1));
    if(r){r.hidden=false;r.classList.add("hit");r.scrollIntoView({block:"center"})}}
})();
/* DW-167 r6: «محفوظاتي» — save numbers on this device (localStorage), filter to them, works offline via the SW cache */
(function(){
  var list=document.getElementById("srcs-list"),inp=document.querySelector("input.sfilter");if(!list||!inp)return;
  var K="salfa_saved",saved=[];try{saved=JSON.parse(localStorage.getItem(K)||"[]")}catch(e){}
  function put(){try{localStorage.setItem(K,JSON.stringify(saved))}catch(e){}}
  var rows=[].slice.call(list.querySelectorAll(".srow[id^=n-]"));
  function paint(r){var b=r.querySelector(".ssave");if(!b)return;var on=saved.indexOf(r.id)>-1;b.setAttribute("aria-pressed",on);b.textContent=on?"★ محفوظ":"☆ احفظ"}
  rows.forEach(paint);
  var bar=document.createElement("button");bar.type="button";bar.className="sfav";bar.setAttribute("aria-pressed","false");
  function cnt(){bar.textContent="⭐ محفوظاتي ("+saved.length+")"}cnt();inp.after(bar);
  var only=false,msg=document.createElement("p");msg.className="lead";msg.hidden=true;msg.textContent="ما حفظت شي للحين. اضغط «☆ احفظ» على أي رقم.";bar.after(msg);
  function apply(){var n=0;rows.forEach(function(r){var q=inp.value.trim().toLowerCase(),ok=(!q||r.textContent.toLowerCase().indexOf(q)>-1)&&(!only||saved.indexOf(r.id)>-1);r.hidden=!ok;if(ok)n++});msg.hidden=!(only&&!saved.length)}
  inp.addEventListener("input",function(){setTimeout(apply,0)});
  bar.addEventListener("click",function(){only=!only;bar.setAttribute("aria-pressed",only);apply()});
  list.addEventListener("click",function(e){var b=e.target.closest(".ssave");if(!b)return;var r=b.closest(".srow"),i=saved.indexOf(r.id);
    if(i>-1)saved.splice(i,1);else saved.push(r.id);put();paint(r);cnt();var H=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Haptics;if(H)H.impact({style:"LIGHT"}).catch(function(){});if(only)apply()});
})();
