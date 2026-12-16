(function(){
var LIM=12,open=false,t="",all=[].slice.call(document.querySelectorAll(".sh")),btn=document.createElement("button");
btn.type="button";btn.className="btn sec more-btn";btn.hidden=true;
var g=all.length&&all[0].parentNode;if(g)g.after(btn);
function apply(){var shown=0,match=0;all.forEach(function(a){var ok=!t||a.dataset.t===t;if(ok)match++;var vis=ok&&(open||shown<LIM);if(vis)shown++;a.hidden=!vis});
 btn.hidden=open||match<=LIM;btn.textContent="كمّل ("+(match-shown)+" شورت)"}
btn.addEventListener("click",function(){open=true;apply()});
document.querySelectorAll(".chips button").forEach(function(b){b.addEventListener("click",function(){document.querySelectorAll(".chips button").forEach(function(x){x.setAttribute("aria-pressed",x===b)});t=b.dataset.t||"";open=false;apply()})});
apply();
})();
