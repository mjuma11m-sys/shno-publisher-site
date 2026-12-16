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
