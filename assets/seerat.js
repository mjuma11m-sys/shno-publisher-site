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
