(function(){var D={
 "name": "سيرة آل البيت",
 "status": "live",
 "youtube": "https://www.youtube.com/@seerat.aalalbayt",
 "handle": "@seerat.aalalbayt",
 "buffer_channel_id": "",
 "occasions": [
  {
   "hijri": "1 رجب 1448",
   "date": "2026-12-10",
   "title": "مولد الإمام محمد الباقر (ع)",
   "note": "على رواية"
  },
  {
   "hijri": "10 رجب 1448",
   "date": "2026-12-19",
   "title": "مولد الإمام محمد الجواد (ع)",
   "note": ""
  },
  {
   "hijri": "13 رجب 1448",
   "date": "2026-12-22",
   "title": "مولد الإمام علي بن أبي طالب (ع) بالكعبة",
   "note": ""
  },
  {
   "hijri": "15 رجب 1448",
   "date": "2026-12-24",
   "title": "وفاة السيدة زينب (ع)",
   "note": "على رواية"
  },
  {
   "hijri": "25 رجب 1448",
   "date": "2027-01-03",
   "title": "شهادة الإمام موسى الكاظم (ع)",
   "note": ""
  },
  {
   "hijri": "27 رجب 1448",
   "date": "2027-01-05",
   "title": "المبعث النبوي الشريف",
   "note": ""
  },
  {
   "hijri": "3 شعبان 1448",
   "date": "2027-01-11",
   "title": "مولد الإمام الحسين (ع)",
   "note": ""
  },
  {
   "hijri": "4 شعبان 1448",
   "date": "2027-01-12",
   "title": "مولد أبي الفضل العباس (ع)",
   "note": ""
  },
  {
   "hijri": "5 شعبان 1448",
   "date": "2027-01-13",
   "title": "مولد الإمام علي زين العابدين (ع)",
   "note": ""
  },
  {
   "hijri": "15 شعبان 1448",
   "date": "2027-01-23",
   "title": "مولد الإمام المهدي (عج)",
   "note": ""
  },
  {
   "hijri": "1 رمضان 1448",
   "date": "2027-02-08",
   "title": "بداية شهر رمضان المبارك",
   "note": ""
  }
 ],
 "channel_id": "UC9cRb1ZtQKdpVh8-2bLxZtw"
};
var s=document.getElementById("sr-status");
if(D.youtube&&/^https:\/\//i.test(D.youtube)){var ya=document.createElement("a");ya.className="st live";ya.href=D.youtube;ya.rel="noopener";ya.appendChild(document.createElement("i"));ya.appendChild(document.createTextNode(" اشترك بالقناة على يوتيوب"));if(D.handle){ya.appendChild(document.createTextNode(" · "));var hs=document.createElement("span");hs.dir="ltr";hs.textContent=D.handle;ya.appendChild(hs);}s.replaceChildren(ya);}
else{s.innerHTML='<span class="st"><i></i> القناة تتجهّز الحين، والرابط ينحط هني أول ما تنفتح</span>';}
var t=new Date();t.setHours(0,0,0,0);var ul=document.getElementById("sr-occ"),n=0,first=true;
D.occasions.forEach(function(o){var d=new Date(o.date+"T00:00:00");if(d<t||n>=8)return;n++;
var li=document.createElement("li");if(first){li.className="next";first=false;}
var h=document.createElement("span");h.className="h";h.textContent=o.hijri;
var x=document.createElement("span");x.className="t";x.textContent=o.title;if(o.note){var sm=document.createElement("small");sm.textContent=o.note;x.appendChild(sm);}
var dd=document.createElement("span");dd.className="d";dd.textContent=o.date;
li.append(h,x,dd);ul.appendChild(li);});
if(!n)ul.innerHTML='<li><span class="t">التقويم الجاي ينضاف قريب.</span></li>';
})();

/* DW-176: episodes of this channel, read live from our own uploader (public calendar, only what passed the Islamic checks); data/seerat.json keeps the archive */
(function(){
 var RPC="https://frowdhbazytcmwhrlnmv.supabase.co/rest/v1/rpc/salfa_schedule",K2="sb_publishable_-ZhbJ86HAd40XTHqx1iWcg_088ibnla",TZ="Asia/Bahrain";
 var KN={episode:"حلقة",short:"شورت",podcast:"بودكاست"},note=document.getElementById("sr-note");
 var fd=new Intl.DateTimeFormat("ar-BH",{timeZone:TZ,weekday:"long",day:"numeric",month:"long"}),ft=new Intl.DateTimeFormat("ar-BH",{timeZone:TZ,hour:"numeric",minute:"2-digit"});
 function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
 function card(v,cv){
  var out=v.status==="sent"&&/^[\w-]{11}$/.test(v.video_id||""),a=el(out?"a":"div","v"+(out?"":" soon"));
  if(out){a.href="https://www.youtube.com/"+(v.kind==="short"?"shorts/":"watch?v=")+v.video_id;a.target="_blank";a.rel="noopener"}
  var th=el("span","vt"),src=cv[v.id]||(out?"https://i.ytimg.com/vi/"+v.video_id+"/hqdefault.jpg":"");
  if(src){var im=el("img");im.alt="";im.loading="lazy";im.decoding="async";im.width=320;im.height=180;im.onerror=function(){im.remove()};im.src=src;th.appendChild(im)}
  var b=el("span","vx"),d=new Date(v.at);
  b.append(el("b",null,v.title.replace(/\s*#\S+/g,"").trim()),el("span","vd",(KN[v.kind]||"حلقة")+" · "+fd.format(d)+(out?"":" · "+ft.format(d))));
  a.append(th,b);return a}
 function draw(list,cv){
  var up=list.filter(function(v){return v.status==="scheduled"}).sort(function(a,b){return new Date(a.at)-new Date(b.at)}),
      out=list.filter(function(v){return v.status==="sent"}).sort(function(a,b){return new Date(b.at)-new Date(a.at)});
  [["sr-soon","الجاية",up],["sr-out","انتشرت",out]].forEach(function(r){var x=document.getElementById(r[0]);x.textContent="";if(!r[2].length)return;
   x.appendChild(el("h3",null,r[1]));var g=el("div","vg");r[2].forEach(function(v){g.appendChild(card(v,cv))});x.appendChild(g)});
  note.hidden=!!(up.length+out.length);if(!note.hidden)note.textContent="ما فيه حلقات مجدولة الحين."}
 function js(r){if(!r.ok)throw new Error(r.status);return r.json()}
 var arc=fetch("data/seerat.json").then(js).catch(function(){return{}}),
     live=fetch(RPC,{method:"POST",headers:{"Content-Type":"application/json",apikey:K2},body:"{}"}).then(js).then(function(a){return a.filter(function(j){return j.channel==="seerat"})}).catch(function(){return null});
 Promise.all([arc,live]).then(function(r){var by={};(r[0].videos||[]).forEach(function(v){by[v.id]=v});
  if(r[1]){Object.keys(by).forEach(function(k){if(by[k].status!=="sent")delete by[k]});r[1].forEach(function(v){by[v.id]=v})}
  draw(Object.keys(by).map(function(k){return by[k]}),r[0].covers||{})});
})();
