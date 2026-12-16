/* DW-165 r3: 404 helper. Prefills the search box from the URL slug, submits to search.html#term, refreshes the latest-episodes list. No innerHTML. */
(function(){
var f=document.getElementById("f404"),q=document.getElementById("q404");
if(f&&q){
 var p="";try{p=decodeURIComponent(location.pathname.replace(/^\//,""))}catch(e){}
 p=p.replace(/\.html?$/,"").replace(/[-_\/.]+/g," ").replace(/\b(episode|short|topic)\b/gi," ").replace(/\s+/g," ").trim();
 if(p&&p.length<80)q.value=p;
 f.addEventListener("submit",function(e){var v=q.value.trim();if(!v)return;e.preventDefault();location.href="/search.html#"+encodeURIComponent(v)});
}
var ul=document.getElementById("l404");
if(ul&&window.fetch)fetch("/data/episodes.json").then(function(r){return r.json()}).then(function(j){
 j=j.filter(function(x){return x&&x.id&&x.title}).sort(function(a,b){return String(b.published).localeCompare(String(a.published))}).slice(0,4);
 if(!j.length)return;ul.textContent="";
 j.forEach(function(x){var li=document.createElement("li"),a=document.createElement("a");a.href="/episode-"+encodeURIComponent(x.id)+".html";a.textContent=x.title;li.appendChild(a);ul.appendChild(li)})
}).catch(function(){});
})();
