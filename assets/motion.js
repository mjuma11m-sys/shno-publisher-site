/* CSP (style-src without 'unsafe-inline'): JS-rendered markup carries data-css="css" instead of style="css"; apply it through CSSOM, which CSP allows. */
(function(){
  var BAD = /expression|@import|javascript:|[<\\]|url\((?!\s*['"]?(https:|data:image\/))/i;
  function one(el){ var v = el.getAttribute("data-css"); if (v === null) return; el.removeAttribute("data-css"); if (v && !BAD.test(v)) el.style.cssText += (el.style.cssText && !/;\s*$/.test(el.style.cssText) ? ";" : "") + v; }
  function scan(n){ if (n.nodeType !== 1) return; if (n.hasAttribute("data-css")) one(n); var l = n.querySelectorAll("[data-css]"); for (var i = 0; i < l.length; i++) one(l[i]); }
  scan(document.documentElement);
  new MutationObserver(function(ms){ for (var i = 0; i < ms.length; i++) { var a = ms[i].addedNodes; for (var j = 0; j < a.length; j++) scan(a[j]); } }).observe(document.documentElement, {childList: true, subtree: true});
})();
/* Salfa Studio motion layer (DW-142). No libraries. Skips everything when the user prefers reduced motion. */
(function(){
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hdr = document.querySelector("header.top");
  var bar = document.createElement("div"); bar.className = "progress"; bar.setAttribute("aria-hidden", "true");
  if (!reduce) document.body.appendChild(bar);
  var ticking = false;
  function onScroll(){ if (ticking) return; ticking = true; requestAnimationFrame(function(){
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    if (hdr) hdr.classList.toggle("scrolled", h.scrollTop > 8);
    if (!reduce) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(1, h.scrollTop / max) : 0) + ")";
    ticking = false; }); }
  addEventListener("scroll", onScroll, {passive: true}); onScroll();
  // cursor glow on cards
  document.addEventListener("pointermove", function(e){
    var c = e.target.closest && e.target.closest(".card,.lc"); if (!c) return;
    var r = c.getBoundingClientRect(); c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, {passive: true});
  // hover preview: cycle YouTube's auto frames (1/2/3 = 25/50/75% of the video) on episode and short cards
  if (!reduce) {
    var timer = null, cur = null;
    document.addEventListener("pointerover", function(e){
      var card = e.target.closest && e.target.closest(".lc,.card3,.sh"); if (!card || card === cur) return;
      var img = card.querySelector('img[src*="i.ytimg.com/vi/"]'); if (!img) return;
      stop(); cur = card; var m = img.src.match(/\/vi\/([^/]+)\//); if (!m) return;
      var orig = img.dataset.orig || (img.dataset.orig = img.src), frames = ["hq1", "hq2", "hq3"].map(function(f){ return "https://i.ytimg.com/vi/" + m[1] + "/" + f + ".jpg"; });
      frames.forEach(function(u){ var p = new Image(); p.src = u; });
      var k = 0; card.classList.add("pv");
      timer = setInterval(function(){ img.src = frames[k++ % frames.length]; }, 700);
      card.addEventListener("pointerleave", function lv(){ card.removeEventListener("pointerleave", lv); stop(); }, {once: true});
      function stop(){ if (timer) clearInterval(timer); timer = null; if (cur){ var i2 = cur.querySelector("img[data-orig]"); if (i2) i2.src = i2.dataset.orig; cur.classList.remove("pv"); } cur = null; }
      window.__pvstop = stop;
    }, {passive: true});
  }
  if (reduce || !("IntersectionObserver" in window)) return;
  // reveal on scroll (content is visible without JS; the class is only added here)
  var sel = "main section > h2, main .card, main .lc, main .card3, main .sh, main details, main .hk > div, main .sbox, main article section, main .ways li, main .steps li, main .card2, main .k";
  var els = Array.prototype.slice.call(document.querySelectorAll(sel)).filter(function(el){ var t = el.getBoundingClientRect().top; return t > innerHeight * 0.9 && t < innerHeight * 2.4; });
  if (!els.length) return;
  document.documentElement.classList.add("mo");
  els.forEach(function(el, i){ el.classList.add("rv"); el.style.setProperty("--d", ((i % 4) * 0.07) + "s"); });
  // reveal anything that has reached (or passed) the lower part of the screen; also covers jumps and fast scrolls
  var pending = els.slice();
  function reveal(){ if (!pending.length) return; var lim = innerHeight * 0.92;
    pending = pending.filter(function(el){ if (el.getBoundingClientRect().top < lim){ el.classList.add("in"); return false; } return true; }); }
  addEventListener("scroll", function(){ requestAnimationFrame(reveal); }, {passive: true}); addEventListener("resize", reveal); reveal();
  setTimeout(function(){ pending.forEach(function(el){ el.classList.add("in"); }); pending = []; document.documentElement.classList.add("rv-all"); }, 2500);
  // count-up for the stat strip
  var nums = document.querySelectorAll(".hk b, .kgrid .k b, .kpi b");
  var cio = new IntersectionObserver(function(es){ es.forEach(function(en){ if (!en.isIntersecting) return; cio.unobserve(en.target);
    var el = en.target, txt = el.textContent, n = parseInt(txt.replace(/[^\d]/g, ""), 10); if (!n || n < 10) return;
    var t0 = performance.now(), dur = 1100; (function step(t){ var p = Math.min(1, (t - t0) / dur), v = Math.round(n * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString("en-US"); if (p < 1) requestAnimationFrame(step); else el.textContent = txt; })(t0); }); }, {threshold: .6});
  Array.prototype.forEach.call(nums, function(b){ cio.observe(b); });
  // pages that render their numbers after load (dashboard, office): pick them up once
  setTimeout(function(){ Array.prototype.forEach.call(document.querySelectorAll(".kgrid .k b, .kpi b"), function(b){ if (!b.dataset.cu){ b.dataset.cu = 1; cio.observe(b); } }); }, 700);
})();
