/* DW-165: owner-only nav items, mobile "more" menu, cover-image fallback. No inline styles (CSP). */
(function(){
  function owner(){try{if(localStorage.getItem("salfa_session"))return true;for(var i=0;i<localStorage.length;i++){if(/^sb-.*-auth-token$/.test(localStorage.key(i)))return true}}catch(e){}return false}
  var own=owner();
  Array.prototype.forEach.call(document.querySelectorAll(".own"),function(a){a.hidden=!own});
  Array.prototype.forEach.call(document.querySelectorAll(".guest"),function(a){a.hidden=own});
  var nv=document.querySelector("header.top nav.links"),mb=nv&&nv.querySelector(".more"),sheet=null,back=null;
  var en=/^en/i.test((nv&&nv.closest("header")||{}).lang||""),T=en?{more:"More links",close:"Close"}:{more:"المزيد من الروابط",close:"إغلاق"};
  function closeMenu(focus){if(!mb)return;nv.classList.remove("open");mb.setAttribute("aria-expanded","false");mb.textContent="⋯";if(sheet)sheet.hidden=true;if(back)back.hidden=true;if(focus)mb.focus()}
  function trapKeys(){return sheet?Array.prototype.filter.call(sheet.querySelectorAll("a[href],button"),function(e){return !e.hidden&&e.offsetParent!==null}):[]}
  function openMenu(){
    if(!sheet){sheet=document.createElement("div");sheet.className="msheet";sheet.id="msheet";sheet.setAttribute("role","dialog");sheet.setAttribute("aria-modal","true");sheet.setAttribute("aria-labelledby","msheet-t");nv.closest("header").appendChild(sheet)}
    if(!back){back=document.createElement("div");back.className="mback";back.setAttribute("aria-hidden","true");document.body.appendChild(back)}
    back.hidden=false;sheet.textContent="";
    var t=document.createElement("span");t.className="sr";t.id="msheet-t";t.textContent=T.more;sheet.appendChild(t);
    Array.prototype.forEach.call(nv.querySelectorAll("a"),function(a){if(a.hidden||getComputedStyle(a).display!=="none")return;var c=a.cloneNode(true);c.removeAttribute("hidden");c.classList.remove("x","own");sheet.appendChild(c)});
    var cb=document.createElement("button");cb.type="button";cb.className="msx";cb.textContent="✕ "+T.close;cb.addEventListener("click",function(){closeMenu(true)});sheet.appendChild(cb);
    sheet.hidden=false;nv.classList.add("open");mb.setAttribute("aria-expanded","true");mb.setAttribute("aria-controls","msheet");mb.textContent="✕";
    var f=trapKeys();if(f[0])f[0].focus()}
  if(mb&&nv.querySelector("a.x[aria-current]"))mb.setAttribute("data-cur","1");
  else if(mb&&window.matchMedia&&matchMedia("(max-width:600px)").matches&&nv.querySelector("a[aria-current]"))mb.setAttribute("data-cur","1");
  if(mb){mb.setAttribute("aria-label",T.more);mb.addEventListener("click",function(){nv.classList.contains("open")?closeMenu(true):openMenu()});
    document.addEventListener("keydown",function(e){
      if(!nv.classList.contains("open"))return;
      if(e.key==="Escape"){closeMenu(true);return}
      if(e.key!=="Tab")return;
      var f=trapKeys();if(!f.length)return;var first=f[0],last=f[f.length-1],a=document.activeElement;
      if(!sheet.contains(a)){e.preventDefault();(e.shiftKey?last:first).focus()}
      else if(e.shiftKey&&a===first){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&a===last){e.preventDefault();first.focus()}});
    document.addEventListener("click",function(e){if(nv.classList.contains("open")&&!e.target.closest("header.top"))closeMenu()});
    if(window.matchMedia)matchMedia("(min-width:761px)").addEventListener("change",function(m){if(m.matches)closeMenu()})}
  function title(img){var a=img.getAttribute("alt");if(a)return a.replace(/^غلاف (حلقة|شورت)\s*/,"");return ""}
  function fb(img){
    var s=img.getAttribute("src")||"";if(!s||img.dataset.fb==="2")return;
    if(img.dataset.alt&&!img.dataset.alted){img.dataset.alted="1";var al=img.dataset.alt;img.removeAttribute("srcset");img.removeAttribute("sizes");img.src=al;return}
    if(/maxresdefault/.test(s)&&!img.dataset.fb){img.dataset.fb="1";img.src=s.replace("maxresdefault","hqdefault");return}
    img.dataset.fb="2";var d=document.createElement("div");d.className="imgfb";d.setAttribute("role","img");
    var t=title(img);d.setAttribute("aria-label",t||"غلاف");if(t){var sp=document.createElement("span");sp.textContent=t;d.appendChild(sp)}
    img.replaceWith(d)}
  document.addEventListener("error",function(e){if(e.target&&e.target.tagName==="IMG")fb(e.target)},true);
  function sweep(){Array.prototype.forEach.call(document.querySelectorAll("img[src]"),function(i){if(i.complete&&i.naturalWidth===0)fb(i)})}
  sweep();window.addEventListener("load",sweep);
  /* DW-167 r3: bell on every page — YouTube bell subscribe + RSS (no push server, so we say so) */
  (function(){var hd=document.querySelector("header.top .wrap");if(!hd||en)return;
    var b=document.createElement("button");b.type="button";b.className="bellbtn";b.setAttribute("aria-label","نبّهني بحلقة جديدة");b.setAttribute("aria-expanded","false");b.textContent="🔔";
    var pop=document.createElement("div");pop.className="bellpop";pop.hidden=true;pop.setAttribute("role","dialog");pop.setAttribute("aria-label","تنبيه حلقة جديدة");
    pop.innerHTML='<p>نبّهني أول ما تنزل حلقة:</p><a href="https://www.youtube.com/@shnoalsalfa_bh?sub_confirmation=1" target="_blank" rel="noopener">اشترك بيوتيوب وفعّل الجرس</a><a href="feed.xml">RSS الحلقات</a><a href="feed-shorts.xml">RSS الشورتس</a><small>التنبيه يوصلك من يوتيوب أو قارئ RSS، مو من الموقع.</small>';
    hd.appendChild(b);hd.appendChild(pop);
    b.addEventListener("click",function(ev){ev.stopPropagation();var o=pop.hidden;pop.hidden=!o;b.setAttribute("aria-expanded",String(o))});
    document.addEventListener("click",function(ev){if(!pop.hidden&&!ev.target.closest(".bellpop")){pop.hidden=true;b.setAttribute("aria-expanded","false")}});
    document.addEventListener("keydown",function(ev){if(ev.key==="Escape"&&!pop.hidden){pop.hidden=true;b.setAttribute("aria-expanded","false");b.focus()}});
  })();
})();
