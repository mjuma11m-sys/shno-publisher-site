(function(){var p=decodeURIComponent(location.pathname.replace(/^\//,"")).replace(/\.html?$/,"").replace(/[-_\/.]+/g," ").replace(/\b(episode|short|topic)\b/gi," ").trim();
if(p&&p.length<80){var a=document.getElementById("sq");a.textContent="«"+p+"»";a.href="/search.html#"+encodeURIComponent(p);document.getElementById("sug").hidden=false}})();
