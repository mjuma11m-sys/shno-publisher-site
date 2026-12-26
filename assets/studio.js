(function(){
const SB=supabase.createClient("https://frowdhbazytcmwhrlnmv.supabase.co","sb_publishable_-ZhbJ86HAd40XTHqx1iWcg_088ibnla",{auth:{flowType:"implicit",detectSessionInUrl:true,persistSession:true}});
const FN="https://frowdhbazytcmwhrlnmv.supabase.co/functions/v1/salfa-tiktok";
const $=id=>document.getElementById(id);const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl=u=>{u=String(u==null?"":u);return /^(https:\/\/|\/(?!\/)|[^:]*$)/.test(u)&&!/^\s*(javascript|data|vbscript):/i.test(u)?u:"#"};
const eu=u=>esc(safeUrl(u));
const PL={PUBLIC_TO_EVERYONE:"الكل",MUTUAL_FOLLOW_FRIENDS:"الأصدقاء",FOLLOWER_OF_CREATOR:"المتابعين",SELF_ONLY:"أنا بس",DRAFT:"مسودة"};
const ST={SENT:"انرسل",PUBLISH_COMPLETE:"انتشر ✓",SEND_TO_USER_INBOX:"وصل للتطبيق كمسودة",FAILED:"انرفض"};
const AI="\n🤖 صوت بالذكاء الاصطناعي";
const MUSIC='<a href="https://www.tiktok.com/legal/page/global/music-usage-confirmation/en" target="_blank" rel="noopener">Music Usage Confirmation</a>';
const BRAND='<a href="https://www.tiktok.com/legal/page/global/bc-policy/en" target="_blank" rel="noopener">Branded Content Policy</a>';
let S=null,cur=null;
const getTS=()=>{try{return localStorage.getItem("salfa_session")}catch(e){return null}};
async function call(body,url){const h={"Content-Type":"application/json",apikey:"sb_publishable_-ZhbJ86HAd40XTHqx1iWcg_088ibnla"};const ts=getTS();if(ts)h["X-Salfa-Session"]=ts;{let session=null;try{session=(await withTimeout(SB.auth.getSession(),8000)).data.session}catch(e){}if(session)h.Authorization="Bearer "+session.access_token}
 const r=await fetch(url||FN,{method:"POST",headers:h,body:JSON.stringify(body)});const j=await r.json().catch(()=>({error:"رد غير مفهوم"}));if(!r.ok){const e=new Error(j.error||("خطأ "+r.status));e.missing=j.missing;throw e}return j}
function ovcap(){const t=$("cap").value.replace(AI,"").trim();const short=t.length>150?t.slice(0,150)+"… المزيد":t;$("ovc").innerHTML=esc(short).replace(/(#[^\s#]+)/g,'<span class="tg">$1</span>');$("ovn").textContent=S&&S.creator.creator_username?"@"+S.creator.creator_username:""}
function refresh(){if(!cur)return;ovcap();const priv=$("priv").value,disc=$("disc").checked,own=$("b-own").checked;$("discbox").hidden=!disc;const self=priv==="SELF_ONLY";$("b-paid").disabled=self;$("t-paid").setAttribute("aria-disabled",self);if(self)$("b-paid").checked=false;const paid=$("b-paid").checked;
 $("disclabel").textContent=disc?(paid?"بيطلع على الفيديو «شراكة مدفوعة» (Paid partnership).":own?"بيطلع على الفيديو «محتوى ترويجي» (Promotional content).":"اختار نوع واحد على الأقل."):"";
 $("consent").innerHTML="بالنشر، أنت توافق على "+(disc&&paid?BRAND+" و":"")+MUSIC+" من تيك توك.";
 $("cc").textContent=$("cap").value.length+" / 2200";$("go").disabled=!priv||!$("cap").value.trim()||(disc&&!own&&!paid)||!cur.media}
function show(id){cur=S.queue.find(q=>q.id===id)||S.queue[0];if(!cur){$("f").hidden=true;$("empty").hidden=false;return}
 $("f").hidden=false;$("empty").hidden=true;
 $("pick").innerHTML=S.queue.map(q=>`<option value="${esc(q.id)}"${q.id===cur.id?" selected":""}>${esc(q.id)} · ${esc(q.caption.split("#")[0].trim().slice(0,60))}</option>`).join("");
 $("qn").textContent=S.queue.length+" بالطابور";
 $("pv").innerHTML=cur.media?`<video src="${eu(cur.media)}" controls playsinline preload="metadata"></video>`:`<div class="ph">ملف الفيديو مو مرفوع على الموقع</div>`;
 $("cap").value=cur.caption+AI;
 $("priv").innerHTML='<option value="" selected disabled>اختار…</option>'+S.creator.privacy_level_options.map(o=>`<option value="${esc(o)}">${esc(PL[o]||o)}</option>`).join("");
 for(const k of ["comment","duet","stitch"])$("c-"+k).checked=false;$("disc").checked=$("b-own").checked=$("b-paid").checked=false;$("msg").textContent="";refresh()}
function renderHistory(h){$("hist").hidden=!h.length;$("hb").innerHTML=h.map(r=>`<tr><td>${new Date(r.created_at).toLocaleString("ar-BH",{dateStyle:"short",timeStyle:"short"})}</td><td>${esc(r.item_id)}</td><td>${PL[r.privacy]||esc(r.privacy)}</td><td>${ST[r.status]||esc(r.status)}</td></tr>`).join("")}
let BQ=[],barm=false;const BPL={youtube:"يوتيوب",tiktok:"تيك توك"};
async function loadBuffer(){$("bx").hidden=false;let r;try{r=await call({action:"buffer_queue"})}catch(e){$("bmsg").className="msg err";$("bmsg").textContent=e.message;return}
 $("bset").hidden=r.configured;$("bgo").disabled=!r.configured;BQ=r.queue||[];$("bqn").textContent=BQ.length?`(${BQ.length} بالطابور)`:"";
 $("bpick").innerHTML=BQ.length?BQ.map(x=>`<option value="${esc(x.id)}">${esc(x.id)} · ${esc(x.caption.slice(0,60))}${x.youtube?" · ✓ يوتيوب":""}${x.tiktok?" · ✓ تيك توك":""}</option>`).join(""):'<option value="">الطابور خلص</option>';
 $("bhist").innerHTML=(r.history||[]).map(h=>`<li>${esc(h.item_id)} · ${esc(BPL[h.platform]||h.platform)} · ${new Date(h.created_at).toLocaleString("ar-BH",{dateStyle:"medium",timeStyle:"short"})}</li>`).join("");bpick()}
function bpick(){const x=BQ.find(y=>y.id===$("bpick").value);barm=false;$("bgo").textContent="انشر الحين";if(!x){$("bform").querySelectorAll("textarea,input,button").forEach(el=>{if(el.id!=="bgo")el.disabled=true});$("bgo").disabled=true;return}
 $("bcap").value=x.caption;$("btitle").value=x.caption.split("\n")[0].replace(/\s*#\S+/g,"").trim().slice(0,90);$("b-yt").checked=!x.youtube;$("b-yt").disabled=x.youtube;$("b-tt").checked=!x.tiktok;$("b-tt").disabled=x.tiktok;
 if(x.media){$("bpv").src=x.media;$("bpv").hidden=false}else $("bpv").hidden=true}
$("bpick").addEventListener("change",bpick);
$("bgo").addEventListener("click",async()=>{const pf=[["youtube","b-yt"],["tiktok","b-tt"]].filter(([,i])=>$(i).checked&&!$(i).disabled).map(([p])=>p);const m=$("bmsg");m.className="msg";
 if(!pf.length){m.className="msg err";m.textContent="اختار يوتيوب أو تيك توك";return}
 if(!barm){barm=true;$("bgo").textContent="متأكد؟ اضغط مرة ثانية";m.textContent="بينتشر للعامة على "+pf.map(p=>BPL[p]).join(" و ");return}
 $("bgo").disabled=true;m.textContent="جاري النشر…";
 try{const r=await call({action:"buffer_post",id:$("bpick").value,platforms:pf,caption:$("bcap").value,title:$("btitle").value});m.className="msg ok";m.textContent=Object.entries(r.results).map(([p,v])=>`${BPL[p]}: ${v}`).join(" · ");await loadBuffer()}
 catch(e){m.className="msg err";m.textContent=e.message}finally{$("bgo").disabled=false;barm=false;$("bgo").textContent="انشر الحين"}});
(function(){const Y=window.YTT;if(!Y)return;let CUES=null;
 const li=(ok,m)=>`<li data-css="color:var(${ok?"--ok":"--fg"})">${ok?"✓":"✗"} ${esc(m)}</li>`;
 function title(){const r=Y.checkTitle($("yt-t").value,$("yt-h").value);$("yt-tr").innerHTML=$("yt-t").value.trim()?`<p><b data-css="font-size:1.4em">${r.score}</b>/100 · ${r.chars} حرف</p><ul data-css="margin:6px 0 0;padding-inline-start:18px;line-height:1.9">${r.issues.map(i=>li(false,i[1])).join("")}${r.good.map(g=>li(true,g)).join("")}</ul>`:""}
 $("yt-t").addEventListener("input",title);$("yt-h").addEventListener("input",title);
 const read=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result));r.onerror=no;r.readAsText(f)});
 async function chap(){const f=$("yt-sf").files[0];if(!f)return;CUES=Y.parseSubs(await read(f));const n=Math.max(3,Math.min(20,parseInt($("yt-n").value,10)||7));const r=Y.chapters(CUES,n);
  if(r.error){$("yt-cr").innerHTML=`<p class="msg err">${esc(r.error)}</p>`;return}
  const txt=r.chapters.map(c=>c.label+" "+c.draft).join("\n");
  $("yt-cr").innerHTML=`<p class="msg ${r.valid?"ok":"err"}">${r.valid?r.chapters.length+" فصول، تنفع ليوتيوب":"ما تنفع ليوتيوب: تحتاج 3 فصول على الأقل، أول واحد 00:00، وكل فصل 10 ثواني"}</p><textarea id="yt-ct" dir="auto" data-css="min-height:140px">${esc(txt)}</textarea><div class="row"><button class="btn3" type="button" id="yt-cc">انسخ</button></div>`;
  $("yt-cc").onclick=async()=>{try{await navigator.clipboard.writeText($("yt-ct").value);$("yt-cc").textContent="انتسخ ✓"}catch(e){$("yt-ct").select()}};if($("yt-rf").files[0])ret()}
 async function ret(){const f=$("yt-rf").files[0];if(!f)return;const r=Y.retention(await read(f),parseFloat($("yt-d").value)||0,CUES);
  if(r.error){$("yt-rr").innerHTML=`<p class="msg err">${esc(r.error)}</p>`;return}
  const where=c=>c.seconds!==null?Y.mmss(c.seconds):c.from+(r.pctAxis?"%":"");
  $("yt-rr").innerHTML=`<p>${r.points} نقطة · من ${r.start.toFixed(1)}% إلى ${r.end.toFixed(1)}%</p>
  <p><b>تسريب البداية:</b> ${r.hookLeak}% راحوا بأول 30 ثانية (${esc(r.verdict)}). تحت 25% زين. صلّح أول جملة قبل أي شي.</p>
  <p><b>أقوى لحظات الطلعة:</b></p><ul data-css="margin:0;padding-inline-start:18px;line-height:1.9">${r.cliffs.length?r.cliffs.map(c=>`<li>−${c.lost}% عند ${esc(String(where(c)))}${c.said?` · «${esc(c.said)}»`:""}</li>`).join(""):"<li>ما فيه نزلة حادة، النزول تدريجي</li>"}</ul>
  <p data-css="margin-top:8px"><b>النزول بالنص:</b> ${r.slide} لكل وحدة. النزول الثابت مشكلة إيقاع، قصّر النص بدل ما تعيد كتابته.</p>${r.pctAxis&&!(parseFloat($("yt-d").value)>0)?'<p class="hint">حط مدة الفيديو عشان تطلع اللحظات بالدقيقة والثانية.</p>':""}`}
 $("yt-sf").addEventListener("change",chap);$("yt-n").addEventListener("change",chap);$("yt-rf").addEventListener("change",ret);$("yt-d").addEventListener("change",ret)})();
let ADM=false;
function renderAdmins(list){$("adl").innerHTML=list.length?list.map(a=>`<li class="row" data-css="justify-content:space-between;background:var(--bg2);border:1px solid var(--line);border-radius:12px;padding:10px 14px"><span dir="ltr" data-css="unicode-bidi:isolate">${esc(a.email)}</span><button class="btn3" type="button" data-rm="${esc(a.email)}">شيل</button></li>`).join(""):'<li class="hint">ما فيه مشرفين غيرك.</li>';
 $("adl").querySelectorAll("[data-rm]").forEach(b=>b.addEventListener("click",async()=>{if(b.dataset.arm!=="1"){b.dataset.arm="1";b.textContent="متأكد؟";return}
  try{const r=await call({action:"admin_remove",email:b.dataset.rm});renderAdmins(r.admins);$("adm").className="msg ok";$("adm").textContent="انشال"}catch(e){$("adm").className="msg err";$("adm").textContent=e.message}}))}
async function loadAdmins(){try{const r=await call({action:"admins"});ADM=true;$("tab-admins").hidden=false;renderAdmins(r.admins)}catch(e){ADM=false;$("tab-admins").hidden=true}}
$("adf").addEventListener("submit",async ev=>{ev.preventDefault();const e=$("ade").value.trim().toLowerCase();const m=$("adm");
 if(!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(e)){m.className="msg err";m.textContent="اكتب إيميل صحيح";return}
 $("adb").disabled=true;try{const r=await call({action:"admin_add",email:e});renderAdmins(r.admins);$("ade").value="";m.className="msg ok";m.textContent="انضاف. يقدر يدخل الحين."}catch(x){m.className="msg err";m.textContent=x.message}finally{$("adb").disabled=false}});
const QFN="https://frowdhbazytcmwhrlnmv.supabase.co/functions/v1/salfa-queue";
const bhDay=o=>new Date(Date.now()+3*36e5+o*864e5).toISOString().slice(0,10);
const fmtDue=d=>new Date(d+"T12:00:00Z").toLocaleDateString("ar-BH",{weekday:"long",day:"numeric",month:"long"});
var TI=null;
const md2txt=s=>s.replace(/\*\*/g,"");
async function loadTI(){try{const r=await SALFA_FETCH("team-intel.json");if(!r.ok)return;TI=await r.json();$("ti").hidden=false;
 $("tirules").textContent="من أرقامنا ("+TI.n+" شورت، وسيط المشاهدة "+TI.median_watch+"%): "+TI.rules.map(md2txt).join(" · ");
 if(TI.trend){$("titr").hidden=false;$("tid").textContent="مواضيع اليوم · "+TI.trend.date;$("titx").textContent=TI.trend.text+(TI.trend.package?"\n\n— التغليف —\n"+TI.trend.package:"")}else $("tinone").hidden=false;
 if($("aql").children.length)loadAQ()}catch(e){}}
function scoreTag(id){const s=TI&&TI.scores&&TI.scores[id];if(!s)return"";return ` <span class="hint" title="${esc(s.tip||"تقدير من أرقامنا")}">${s.weak?"⚠️":"✅"} ${esc(s.pred)}%${s.weak&&s.tip?" · "+esc(s.tip):""}</span>`}
const SLOTS=[[11,47,"الصبح"],[20,43,"بالليل"]];
function slotAt(n){const now=new Date(Date.now()+3*36e5);let d=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate())),k=0;const mins=now.getUTCHours()*60+now.getUTCMinutes();
 while(k<SLOTS.length&&SLOTS[k][0]*60+SLOTS[k][1]<=mins)k++;let left=n;while(true){if(k>=SLOTS.length){k=0;d=new Date(d.getTime()+864e5)}if(left===0)break;left--;k++}return{d,label:SLOTS[k][2]}}
function whenBox(x,i,mode){const f=(d,o)=>d.toLocaleDateString("ar-BH",Object.assign({timeZone:"UTC"},o));let d,lab;
 if(x.flag==="date"){d=new Date(x.due+"T12:00:00Z");lab="مثبّت"}else if(mode==="skip"){return '<div class="when"><b>—</b><small>متخطّى</small></div>'}else{const s=slotAt(i);d=s.d;lab=s.label}
 return `<div class="when"><small>${esc(f(d,{weekday:"long"}))}</small><b>${esc(f(d,{day:"numeric"}))}</b><small>${esc(f(d,{month:"short"}))} · ${esc(lab)}</small></div>`}
// DW-143: cover thumbnail + repeat warning per queue row
function coverUrl(x){return x.cover||(x.media||"").replace(/\.mp4(\?.*)?$/,"-cover.jpg")}
function thumbBox(x){if(!x.media)return '<span class="thb" aria-hidden="true"></span>';
 return `<button type="button" class="thb" data-thumb="${eu(x.media)}" aria-label="كبّر الغلاف"><img loading="lazy" alt="" src="${eu(coverUrl(x))}"></button>`}
function thumbFallback(root){root.querySelectorAll(".thb img").forEach(im=>{if(im.dataset.w)return;im.dataset.w=1;const fb=()=>{const b=im.parentElement;const v=document.createElement("video");v.muted=true;v.preload="metadata";v.playsInline=true;v.src=b.dataset.thumb+"#t=2";im.replaceWith(v);
  const cap=b.closest("li").querySelector(".cap b");if(cap&&!cap.parentElement.querySelector(".wb.nc"))cap.insertAdjacentHTML("afterend",' <span class="wb nc" title="ما فيه ملف غلاف؛ يتعرض فريم الثانية 2">⚠️ بدون غلاف</span>')};
  if(im.complete&&!im.naturalWidth)fb();else im.addEventListener("error",fb,{once:true})});
 root.querySelectorAll(".thb[data-thumb]").forEach(b=>{if(b.dataset.w)return;b.dataset.w=1;b.addEventListener("click",()=>b.classList.toggle("big"))})}
const STOPW=new Set("البحرين شنو السالفة السالفة؟ الحلقة كاملة بالقناة كانت كان صار صارت اللي هذا هذي ليش كم وين متى أول اكثر أكثر من على في عن مع بس ولا يعني سنة".split(" "));
function words(t){return new Set(String(t||"").split("#")[0].replace(/[^\p{L}\p{N}\s]/gu," ").split(/\s+/).map(w=>w.replace(/^(و|ال|بال|وال)(?=\p{L}{3})/u,"")).filter(w=>w.length>=3&&!STOPW.has(w)))}
let PUB=null,DUP={};
async function loadPub(){if(PUB)return PUB;try{const x=await (await fetch("feed-shorts.xml",{cache:"no-store"})).text();PUB=[...new DOMParser().parseFromString(x,"text/xml").querySelectorAll("item > title")].map(t=>t.textContent)}catch(e){PUB=[]}return PUB}
function dupScan(items,pub){DUP={};const W=items.map(x=>words(x.caption));const P=pub.map(words);
 const sim=(a,b)=>{let n=0;a.forEach(w=>{if(b.has(w))n++});return n>=3&&n/(a.size+b.size-n)>=0.5};
 items.forEach((x,i)=>{for(let j=0;j<items.length;j++)if(j!==i&&sim(W[i],W[j])){DUP[x.id]="يشبه "+items[j].id;return}
  for(let j=0;j<P.length;j++)if(sim(W[i],P[j])){DUP[x.id]="يشبه منشور: "+pub[j].slice(0,40);return}})}
function dupTag(id){return DUP[id]?` <span class="wb" title="${esc(DUP[id])}">🔁 ${esc(DUP[id])}</span>`:""}
function aqRow(x,i,mode){const tag=x.flag==="next"?' <span class="tc" data-css="background:var(--ac);color:#1a1300">الجاي</span>':"";
 const b=x.flag==="skip"?`<button class="btn3" type="button" data-q="${esc(x.id)}" data-f="">رجّعه</button>`:(x.flag==="next"||x.flag==="date")?`<button class="btn3" type="button" data-q="${esc(x.id)}" data-f="">إلغاء</button>`:`<button class="btn3" type="button" data-q="${esc(x.id)}" data-f="next">⏫ قدّمه</button><button class="btn3" type="button" data-d="${esc(x.id)}">📅</button><button class="btn3" type="button" data-q="${esc(x.id)}" data-f="skip">تخطّى</button>`;
 return `<li class="th">${whenBox(x,i,mode)}${thumbBox(x)}<div class="what"><span class="cap"><b>${esc(x.caption.split("#")[0].trim().slice(0,90))}</b>${tag}${scoreTag(x.id)}${dupTag(x.id)}<br><small class="hint">${esc(x.id)}</small></span><span class="acts">${b}</span><div class="row" data-dp="${esc(x.id)}" hidden data-css="gap:6px"><input type="date" min="${bhDay(1)}" max="${bhDay(90)}" value="${bhDay(1)}" aria-label="يوم النشر"><button class="btn2" type="button" data-ds="${esc(x.id)}">ثبّت اليوم</button></div></div></li>`}
const HYP={instagram:"إنستغرام",tiktok:"تيك توك",youtube:"يوتيوب"};
function hyRow(x,mode){const tag=x.flag==="next"?' <span class="tc" data-css="background:var(--ac);color:#1a1300">الجاي</span>':"";
 const on=Object.entries(x.posted||{}).filter(([,v])=>v).map(([k])=>HYP[k]||k);
 const b=mode==="done"?"":x.flag==="skip"?`<button class="btn3" type="button" data-hq="${esc(x.id)}" data-f="">رجّعه</button>`:x.flag==="next"?`<button class="btn3" type="button" data-hq="${esc(x.id)}" data-f="">إلغاء</button>`:`<button class="btn3" type="button" data-hq="${esc(x.id)}" data-f="next">⏫ قدّمه</button><button class="btn3" type="button" data-hq="${esc(x.id)}" data-f="skip">تخطّى</button>`;
 return `<li><div class="when"><b>🎬</b><small>${on.length?esc(on.join(" · ")):"ما نزل"}</small></div><div class="what"><span class="cap"><b>${esc(x.title||x.id)}</b>${tag}<br><small class="hint">${esc(x.id)}</small></span>${x.media?`<a class="hint" href="${eu(x.media)}" target="_blank" rel="noopener">شوف الفيديو</a>`:""}<span class="acts">${b}</span></div></li>`}
async function loadHY(body){const m=$("hym");try{const r=await call(body||{action:"hayati"},QFN);
 $("hyauto").checked=r.auto!==false;$("hyautot").textContent=r.auto!==false?"النشر التلقائي لحياتي شغّال":"النشر التلقائي لحياتي موقّف ⏸";
 $("hystats").innerHTML=`<span>📦 بالطابور: <b>${r.next.length}</b></span><span>⚡ ريل واحد باليوم</span><span>✅ نزل: <b>${r.done.length}</b></span>`;
 $("tch").textContent=r.next.length||"";
 $("hyl").innerHTML=r.next.length?r.next.map(x=>hyRow(x)).join(""):'<li class="hint" data-css="display:block">الطابور فاضي. ضيف ريلز بـ data/hayati-queue.json.</li>';
 $("hys").hidden=!r.skipped.length;$("hysl").innerHTML=r.skipped.map(x=>hyRow(x)).join("");
 $("hyd").hidden=!r.done.length;$("hydl").innerHTML=r.done.map(x=>hyRow(x,"done")).join("");
 document.querySelectorAll("#hy [data-hq]").forEach(b=>b.addEventListener("click",async()=>{b.disabled=true;await loadHY({action:"hayati_flag",id:b.dataset.hq,flag:b.dataset.f||null});if(m.className!=="msg err"){m.className="msg ok";m.textContent=b.dataset.f==="next"?"بينزل بالنشر الجاي":b.dataset.f==="skip"?"انشال من النشر التلقائي":"رجع لمكانه"}}))}
 catch(e){m.className="msg err";m.textContent=e.message}}
$("hyauto").addEventListener("change",async ev=>{const on=ev.target.checked;ev.target.disabled=true;await loadHY({action:"hayati_auto",on});ev.target.disabled=false;const m=$("hym");if(m.className!=="msg err"){m.className="msg ok";m.textContent=on?"النشر التلقائي لحياتي رجع يشتغل":"وقّفنا النشر التلقائي لحياتي لين ترجّعه"}});
const IGFN="https://frowdhbazytcmwhrlnmv.supabase.co/functions/v1/salfa-instagram";
const IGST={published:"✅ نزل",processing:"⏳ إنستغرام يجهّزه",failed:"⚠️ ما نزل",queued:"بالانتظار",cancelled:"انلغى"};
async function loadIG(body){const m=$("igm");try{const r=await call(body||{action:"status"},IGFN);
 $("igf").hidden=r.connected;$("igact").hidden=!r.connected;
 $("igstats").innerHTML=r.connected?`<span>🔗 مربوط: <b>@${esc(r.username||"")}</b></span><span>📦 الجاي: <b>${esc(r.next||"—")}</b></span><span>⏰ ${esc(r.slot)}</span>${r.on?"":"<span>⏸ موقّف</span>"}`:'<span>🔌 مو مربوط بعد</span>';
 $("igl").innerHTML=(r.held||[]).map(x=>`<li><div><b>${esc(x.id)}</b> · ⛔ موقوف<div class="hint">${esc(x.why)}</div></div></li>`).join("")+(r.posts||[]).map(p=>`<li><div><b>${esc(p.item_id||"")}</b> · ${IGST[p.status]||esc(p.status)}${p.permalink?` · <a href="${eu(p.permalink)}" target="_blank" rel="noopener">افتح</a>`:""}${p.error?`<div class="hint">${esc(p.error)}</div>`:""}</div>${p.status==="failed"?`<button class="btn3" type="button" data-igr="${esc(p.item_id)}">جرّب مرة ثانية</button>`:""}</li>`).join("");
 document.querySelectorAll("#ig [data-igr]").forEach(b=>b.addEventListener("click",()=>{b.disabled=true;loadIG({action:"retry",id:b.dataset.igr})}));
 if(body&&body.action==="run"){m.className="msg ok";m.textContent=(r.log||[]).join(" · ")||"ما في شي ينتظر"}else if(body){m.className="msg ok";m.textContent="تم"}}
 catch(e){m.className="msg err";m.textContent=e.message}}
$("igf").addEventListener("submit",async ev=>{ev.preventDefault();const t=$("igt").value.trim();if(!t)return;$("igc").disabled=true;await loadIG({action:"connect",token:t});$("igt").value="";$("igc").disabled=false;await loadIG()});
$("igrun").addEventListener("click",()=>loadIG({action:"run"}));
$("igout").addEventListener("click",async()=>{const b=$("igout");if(b.dataset.c!=="1"){b.dataset.c="1";b.textContent="متأكد؟ اضغط مرة ثانية";return}b.dataset.c="";b.textContent="فك الربط";await loadIG({action:"disconnect"});await loadIG()});
async function loadAQ(body){const m=$("aqm");try{const r=await call(body||{action:"list"},QFN);$("aq").hidden=false;
 $("aqauto").checked=r.auto!==false;$("aqautot").textContent=r.auto!==false?"النشر التلقائي شغّال":"النشر التلقائي موقّف ⏸";
 const sch=r.scheduled||[];dupScan([...sch,...r.next,...(r.skipped||[])],await loadPub());$("aqsch").hidden=!sch.length;$("aqschl").innerHTML=sch.map((x,i)=>aqRow(x,i,"date")).join("");
 const tot=r.total!=null?r.total:r.next.length,pd=r.perDay||2,days=Math.ceil(tot/pd),end=slotAt(Math.max(0,tot-1)).d.toLocaleDateString("ar-BH",{day:"numeric",month:"long",timeZone:"UTC"});
 $("aqstats").innerHTML=`<span>📦 بالطابور: <b>${tot}</b></span><span>⚡ ${pd} باليوم + شورت الطيار الآلي</span><span>🏁 يخلص تقريباً: <b>${tot?end:"—"}</b> (${days} يوم)</span>`;
 $("aql").innerHTML=r.next.length?r.next.map((x,i)=>aqRow(x,i)).join(""):'<li class="hint" data-css="display:block">ما فيه شي بالطابور. الطيار الآلي يكمّل ينزّل شورت جديد كل يوم.</li>';
 $("aqs").hidden=!r.skipped.length;$("aqsl").innerHTML=r.skipped.map((x,i)=>aqRow(x,i,"skip")).join("");thumbFallback($("aq"));
 document.querySelectorAll("#aq [data-q]").forEach(b=>b.addEventListener("click",async()=>{b.disabled=true;await loadAQ({action:"flag",id:b.dataset.q,flag:b.dataset.f||null});if(m.className!=="msg err"){m.className="msg ok";m.textContent=b.dataset.f==="next"?"بينزل بالنشر الجاي":b.dataset.f==="skip"?"انشال من النشر التلقائي":"رجع لمكانه"}}));
 document.querySelectorAll("#aq [data-d]").forEach(b=>b.addEventListener("click",()=>{const p=document.querySelector(`#aq [data-dp="${CSS.escape(b.dataset.d)}"]`);p.hidden=!p.hidden;if(!p.hidden)p.querySelector("input").focus()}));
 document.querySelectorAll("#aq [data-ds]").forEach(b=>b.addEventListener("click",async()=>{const d=document.querySelector(`#aq [data-dp="${CSS.escape(b.dataset.ds)}"] input`).value;b.disabled=true;
  m.className="msg";m.textContent="";await loadAQ({action:"flag",id:b.dataset.ds,flag:"date",due:d});if(m.className!=="msg err"){m.className="msg ok";m.textContent=`انجدول: ينزل ${fmtDue(d)} الساعة 8:43 بالليل`}}))}
 catch(e){$("aq").hidden=false;m.className="msg err";m.textContent=e.message}}
$("aqauto").addEventListener("change",async ev=>{const on=ev.target.checked;ev.target.disabled=true;await loadAQ({action:"auto",on});ev.target.disabled=false;const m=$("aqm");if(m.className!=="msg err"){m.className="msg ok";m.textContent=on?"النشر التلقائي رجع يشتغل":"وقّفنا النشر التلقائي لين ترجّعه"}});
const GK={motion:"🎬 موشن",voice:"🎙️ صوت",hf_image:"🖼️ صورة Higgsfield",hf_video:"🎥 فيديو Higgsfield"},GS={new:"ينتظر",running:"قاعد ينسوى",done:"جاهز ✓",failed:"ما زبط",cancelled:"ملغي"};let GM={};
document.querySelectorAll("#gf [data-gt]").forEach(b=>b.addEventListener("click",()=>{const [k,t]=b.dataset.gt.split("|");const r=document.querySelector(`#gf input[name="gk"][value="${k}"]`);if(r){r.checked=true;r.dispatchEvent(new Event("change",{bubbles:true}))}const ta=$("gp");ta.value=t;ta.focus();const i=t.indexOf("[");if(i>=0){const j=t.indexOf("]",i);ta.setSelectionRange(i,j+1)}}));
function genKind(){return document.querySelector('#gf input[name="gk"]:checked').value}
function genUI(){const k=genKind(),hf=k.startsWith("hf_");$("gmw").hidden=!hf;$("gcw").hidden=!hf;$("gc").checked=false;
 $("gm").innerHTML=(GM[k]||[]).map(m=>`<option>${esc(m)}</option>`).join("");$("ga").disabled=k==="voice";
 $("gpl").textContent=k==="voice"?"النص اللي ينقرا (بالبحريني)":k==="motion"?"الوصف (شنو يقول الفيديو، الأرقام، والمصادر)":"وصف الصورة أو اللقطة"}
document.querySelectorAll('#gf input[name="gk"]').forEach(r=>r.addEventListener("change",genUI));
function renderGen(r){GM=r.models||GM;const pend=r.jobs.filter(j=>j.status==="new"||j.status==="running").length;$("tcg").textContent=pend?String(pend):"";
 const fmt=t=>new Date(t).toLocaleString("ar-BH",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"});
 $("gl").innerHTML=r.jobs.length?r.jobs.map(j=>`<li data-css="background:var(--bg2);border:1px solid var(--line);border-radius:14px;padding:10px 12px;display:grid;gap:6px">
  <div class="hint">${GK[j.kind]||esc(j.kind)} · ${esc(j.aspect)}${j.model?" · "+esc(j.model):""} · ${fmt(j.at)} · <b>${GS[j.status]||esc(j.status)}</b></div>
  <p data-css="margin:0;white-space:pre-wrap">${esc(j.prompt.slice(0,300))}</p>${j.note?`<p class="hint" data-css="margin:0">${esc(j.note)}</p>`:""}
  <div class="row" data-css="gap:8px">${j.result_url?`<a class="btn2" href="${eu(j.result_url)}" target="_blank" rel="noopener">افتح</a>`:""}${j.status==="new"?`<button class="btn3" type="button" data-gx="${esc(j.id)}">إلغاء</button>`:""}</div></li>`).join(""):'<li class="hint">ما فيه طلبات للحين.</li>';
 $("gl").querySelectorAll("[data-gx]").forEach(b=>b.addEventListener("click",async()=>{b.disabled=true;try{renderGen(await call({action:"gen_cancel",id:b.dataset.gx},QFN))}catch(e){$("gmsg").className="msg err";$("gmsg").textContent=e.message}}))}

// DW-145 «📤 رفع»: every field the platforms' upload pages ask for; live check from the server; save only when complete
const UP={t:null};const uv=id=>$(id).value.trim();const uc=id=>$(id).checked;
function upPlats(){return [...document.querySelectorAll('#upf input[name="pl"]:checked')].map(x=>x.value)}
function upData(){const P=upPlats(),srt=[["ar",uv("y_srt_ar")],["en",uv("y_srt_en")]].filter(x=>x[1]).map(([l,u])=>({lang:l,url:u}));
 const when=uv("y_when");return {platforms:P,media_url:uv("u_media"),cover_url:uv("u_cover"),
 yt:{title:uv("y_title"),description:$("y_desc").value,tags:uv("y_tags").split(/[,،]/).map(x=>x.trim()).filter(Boolean),category:$("y_cat").value,language:$("y_lang").value,
  kids:$("y_kids").value==="yes"?true:$("y_kids").value==="no"?false:null,age18:uc("y_18"),synthetic:uc("y_syn"),paid:uc("y_paid"),visibility:$("y_vis").value,
  publish_at:when?new Date(when).toISOString():null,type:$("y_type").value,playlist:uv("y_pl"),license:$("y_lic").value,embeddable:uc("y_emb"),notify:uc("y_notify"),comments:uc("y_cmt"),captions:srt,cover_b:uv("u_coverb")||null},
 tt:{caption:$("t_cap").value,ai_label:uc("t_ai"),privacy:$("t_priv").value,comments:uc("t_cmt"),duet:uc("t_duet"),stitch:uc("t_stitch"),cover_ms:parseInt($("t_cover").value,10),brand_own:uc("t_brand")},
 ig:{caption:$("g_cap").value,ai_label:uc("g_ai"),paid:uc("g_paid"),alt:uv("g_alt"),share_to_feed:uc("g_feed")}}}
function upCounts(){document.querySelectorAll("#upf .cnt").forEach(c=>{const n=[...($(c.dataset.c).value||"")].length,m=+c.dataset.max;c.textContent=n+" / "+m;c.classList.toggle("over",n>m)})}
function upShow(){const P=upPlats();document.querySelectorAll("#upf fieldset[data-p]").forEach(f=>f.hidden=!P.includes(f.dataset.p));$("y_when_w").hidden=$("y_vis").value!=="scheduled"}
async function upCheck(){upCounts();upShow();try{const r=await call({action:"upload_check",upload:upData()},QFN);
 const row=(c,i,x)=>`<li class="${c}"><i>${i}</i><span>${esc(x.p)}: ${esc(x.t)}</span></li>`;
 $("u_chk").innerHTML=(r.errors.map(x=>row("e","❌",x)).join("")+r.warns.map(x=>row("w","⚠️",x)).join("")+r.ok.map(x=>row("o","✅",x)).join(""))||'<li class="hint">—</li>';
 $("u_manual").hidden=!r.manual.length;$("u_manl").innerHTML=r.manual.map(m=>`<li>✋ ${esc(m)}</li>`).join("");$("u_save").disabled=r.errors.length>0}
 catch(e){$("u_chk").innerHTML=`<li class="e">${esc(e.message)}</li>`;$("u_save").disabled=true}}
function upSoon(){clearTimeout(UP.t);UP.t=setTimeout(upCheck,500)}
$("upf").addEventListener("input",upSoon);$("upf").addEventListener("change",upSoon);
$("u_tpl").addEventListener("click",()=>{const AI="🤖 صوت بالذكاء الاصطناعي",SP="برعاية «حياتي» على App Store · إعلان · تطبيق صاحب القناة",SUB="🔔 اشترك: https://www.youtube.com/@shnoalsalfa_bh?sub_confirmation=1",APP="https://apps.apple.com/app/id6823956749";
 const add=(id,lines)=>{const el=$(id);lines.forEach(l=>{if(!el.value.includes(l.split(":")[0]))el.value=(el.value.trim()?el.value.trim()+"\n":"")+l})};
 add("y_desc",["المصادر: ",SP.replace("App Store","App Store: "+APP),SUB,AI]);add("t_cap",[AI,"📺 القصص الكاملة على يوتيوب: شنو السالفة؟",SP+" #إعلان"]);add("g_cap",[SP,"* لقطات ببيانات تجريبية",AI]);
 if(!uv("y_tags"))$("y_tags").value="شنو السالفة, البحرين, بالبحريني, قصص, تاريخ البحرين";$("y_paid").checked=true;$("t_brand").checked=true;$("g_paid").checked=true;if(!$("u_cover").value&&/\.mp4$/.test(uv("u_media")))$("u_cover").value=uv("u_media").replace(/\.mp4$/,"-cover.jpg");upCheck()});
function chromeMsg(u){const y=u.yt||{};return ["رسالة لـ Claude in Chrome — خطوات يوتيوب اليدوية","القواعد: لا كلمات سر، لا موافقة على شروط أو مدفوعات.",
 `الفيديو: «${y.title||""}»`,...(u.manual||[]).map((m,i)=>`${i+1}) ${m}`),(y.cover_b?`الغلاف B: ${y.cover_b}`:""),"آخر شي: رجّع لي رابط الفيديو وأي خطوة ما مشت."].filter(Boolean).join("\n")}
async function loadUp(){try{const r=await call({action:"upload_list"},QFN);const ST2={ready:"جاهز للنشر ⏳",publishing:"قاعد ينتشر…",done:"انتشر ✓",failed:"فشل ✗",cancelled:"ملغي"};
 $("u_list").innerHTML=r.uploads.length?r.uploads.map(u=>`<div class="it"><b>${esc((u.yt&&u.yt.title)||(u.tt&&u.tt.caption||"").split("\n")[0].slice(0,80))}</b>
  <span class="hint">${esc(u.platforms.map(p=>({yt:"يوتيوب",tt:"تيك توك",ig:"إنستغرام"})[p]).join(" · "))} · ${ST2[u.status]||esc(u.status)} · ${new Date(u.created_at).toLocaleString("ar-BH",{dateStyle:"short",timeStyle:"short"})}${u.note?" · "+esc(u.note):""}</span>
  ${Object.entries(u.result||{}).map(([p,v])=>`<span class="hint">${esc(p)}: ${v&&v.url?`<a href="${eu(v.url)}" target="_blank" rel="noopener">${esc(v.url)}</a>`:esc(JSON.stringify(v))}</span>`).join("")}
  <div class="row" data-css="gap:6px">${(u.manual||[]).length?`<button class="btn3" type="button" data-cm="${esc(u.id)}">📋 انسخ رسالة كروم</button>`:""}${["ready","failed"].includes(u.status)?`<button class="btn3" type="button" data-uc="${esc(u.id)}">إلغاء</button>`:""}${u.status==="failed"?`<button class="btn3" type="button" data-ur="${esc(u.id)}">حاول مرة ثانية</button>`:""}</div></div>`).join(""):'<p class="hint">ما فيه شي محفوظ للحين.</p>';
 $("u_list").querySelectorAll("[data-cm]").forEach(b=>b.addEventListener("click",async()=>{const u=r.uploads.find(x=>x.id===b.dataset.cm);const t=chromeMsg(u);try{await navigator.clipboard.writeText(t);b.textContent="انسخت ✓"}catch(e){prompt("انسخ:",t)}}));
 $("u_list").querySelectorAll("[data-uc],[data-ur]").forEach(b=>b.addEventListener("click",async()=>{b.disabled=true;await call({action:b.dataset.uc?"upload_cancel":"upload_retry",id:b.dataset.uc||b.dataset.ur},QFN).catch(()=>{});loadUp()}))}
 catch(e){$("u_list").innerHTML=`<p class="msg err">${esc(e.message)}</p>`}}
$("upf").addEventListener("submit",async ev=>{ev.preventDefault();const m=$("u_msg");$("u_save").disabled=true;m.className="msg";m.textContent="نحفظ…";
 try{const r=await call({action:"upload_save",upload:upData()},QFN);m.className="msg ok";m.textContent="انحفظ ✓ ينتشر بأقرب نشر"+(r.manual.length?" · فيه خطوات يدوية، انسخ رسالة كروم من تحت":"");loadUp()}
 catch(e){m.className="msg err";m.textContent=e.message;upCheck()}});
upShow();upCounts();
async function loadGen(){try{renderGen(await call({action:"gen_list"},QFN));genUI()}catch(e){$("gmsg").className="msg err";$("gmsg").textContent=e.message}}
$("gf").addEventListener("submit",async ev=>{ev.preventDefault();const k=genKind(),m=$("gmsg"),p=$("gp").value.trim();
 if(p.length<5){m.className="msg err";m.textContent="اكتب وصف أطول شوي";return}
 if(k.startsWith("hf_")&&!$("gc").checked){m.className="msg err";m.textContent="أكّد إنه يصرف من رصيد Higgsfield";return}
 $("gb").disabled=true;try{renderGen(await call({action:"gen_create",kind:k,prompt:p,aspect:$("ga").value,model:k.startsWith("hf_")?$("gm").value:undefined,confirm:k.startsWith("hf_")?true:undefined},QFN));$("gp").value="";$("gc").checked=false;m.className="msg ok";m.textContent="انطلب ✓ ينسوى بالدفعة الجاية"}catch(e){m.className="msg err";m.textContent=e.message}finally{$("gb").disabled=false}});
const CMFN="https://frowdhbazytcmwhrlnmv.supabase.co/functions/v1/salfa-comments";let CMR=null,CMP="all";
async function loadComments(){let r;try{r=await call({action:"list"},CMFN)}catch(e){$("cmm").className="msg err";$("cmm").textContent=e.message;return}CMR=r;
 const un=r.comments.filter(c=>!c.answered&&!c.dismissed).length;$("tcc").textContent=un?String(un):"";
 $("cmP").innerHTML='<button type="button" class="btn3" data-p="all" aria-pressed="'+(CMP==="all")+'">الكل'+(un?" · "+un:"")+'</button>'+r.platforms.map(p=>'<button type="button" class="btn3" data-p="'+esc(p.key)+'" aria-pressed="'+(CMP===p.key)+'"'+(p.ok?"":' data-css="opacity:.6"')+'>'+esc(p.label)+(p.ok?(p.unanswered?" · "+p.unanswered:" ✓"):" ⏸")+'</button>').join("");
 $("cmP").querySelectorAll("[data-p]").forEach(b=>b.addEventListener("click",()=>{CMP=b.dataset.p;loadCommentsRender()}));loadCommentsRender()}
function loadCommentsRender(){const r=CMR;if(!r)return;$("cmP").querySelectorAll("[data-p]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.p===CMP)));
 const fmtd=t=>t?new Date(t).toLocaleDateString("ar-BH",{day:"numeric",month:"short"}):"";const pl=r.platforms.find(p=>p.key===CMP);
 const off=r.platforms.filter(p=>!p.ok&&(CMP==="all"||p.key===CMP));
 $("cmm").className="msg";$("cmm").innerHTML=off.map(p=>"⏸ <b>"+esc(p.label)+"</b>: "+esc(p.reason)+(p.link?' · <a href="'+eu(p.link)+'" target="_blank" rel="noopener">افتح</a>':"")).join("<br>");
 const list=r.comments.map((c,i)=>({c,i})).filter(x=>(CMP==="all"||x.c.platform===CMP)&&!x.c.dismissed);
 const lbl=k=>{const p=r.platforms.find(x=>x.key===k);return p?p.label:k};
 $("cml").innerHTML=list.length?list.map(({c,i})=>`<article data-css="background:var(--bg2);border:1px solid var(--line);border-radius:14px;padding:12px 14px;display:grid;gap:8px;min-width:0">
  <div class="hint">${esc(lbl(c.platform))} · ${esc(c.author)} · ${fmtd(c.at)}${c.answered?' · <b data-css="color:var(--ok)">✓ رديت</b>':' · <b data-css="color:var(--ac)">بدون رد</b>'}</div>
  <p data-css="margin:0;white-space:pre-wrap;overflow-wrap:anywhere">${esc(c.text)}</p>
  ${!c.answered?`<label class="f">ردك<textarea data-cd="${i}" maxlength="1000" data-css="min-height:70px">${esc(c.draft||"")}</textarea></label>
  <div class="row" data-css="gap:8px;flex-wrap:wrap"><button class="btn2" type="button" data-cs="${i}">📤 أرسل الرد</button><a class="btn3" href="${eu(c.url)}" target="_blank" rel="noopener">افتح بيوتيوب</a>${c.draft?`<button class="btn3" type="button" data-cx="${i}">تخطّى</button>`:""}</div>`:`<a class="hint" href="${eu(c.url)}" target="_blank" rel="noopener">افتح بيوتيوب</a>`}</article>`).join(""):'<p class="hint">ما فيه تعليقات هني تحتاج رد 👌</p>';
 $("cml").querySelectorAll("[data-cs]").forEach(b=>b.addEventListener("click",async()=>{const c=r.comments[+b.dataset.cs],t=$("cml").querySelector(`[data-cd="${b.dataset.cs}"]`).value.trim();
  if(!t){$("cmm").className="msg err";$("cmm").textContent="اكتب الرد أول";return}
  if(!b.dataset.sure){b.dataset.sure="1";b.textContent="متأكد؟ بينتشر باسم القناة";setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent="📤 أرسل الرد"}},4000);return}
  b.disabled=true;b.textContent="يرسل…";try{await call({action:"reply",channel:c.platform,parent_id:c.id,text:t},CMFN);c.answered=true;loadCommentsRender();$("cmm").className="msg ok";$("cmm").textContent="انرسل الرد ✓"}
  catch(e){b.disabled=false;b.textContent="📤 أرسل الرد";$("cmm").className="msg err";$("cmm").textContent=e.message}}));
 $("cml").querySelectorAll("[data-cx]").forEach(b=>b.addEventListener("click",async()=>{const c=r.comments[+b.dataset.cx];try{await call({action:"draft_set",id:c.id,status:"dismissed"},QFN);c.dismissed=true;loadCommentsRender()}catch(e){}}))}
// «ملخص اليوم»: mirrors the tab counters and the next auto-post; live subscribers from salfa-live
function renderToday(){const n=x=>{const t=$(x).textContent.trim();return t||"0"};$("td-msg").textContent=n("tcm");$("td-cmt").textContent=n("tcc");
 const f=document.querySelector("#aql li b");$("td-next").textContent=f?f.textContent:"—"}
document.querySelectorAll("#today [data-go]").forEach(b=>b.addEventListener("click",()=>{tab(b.dataset.go);document.querySelector(".tabs3").scrollIntoView({behavior:"smooth",block:"start"})}));
fetch("https://frowdhbazytcmwhrlnmv.supabase.co/functions/v1/salfa-live",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(d=>{if(d&&d.youtube)$("td-subs").textContent=Number(d.youtube.subs).toLocaleString("en-US");else return SALFA_FETCH("dashboard.json").then(r=>r.json()).then(x=>{$("td-subs").textContent=x.channel.subscribers})}).catch(()=>{});
setInterval(renderToday,1500);
// TikTok followers typed in by hand (until the TikTok stats API is connected) -> dashboard + live card
function loadManual(){call({action:"manual"},QFN).then(r=>{const g=k=>(r.manual||[]).find(x=>x.key===k);const wh=g("yt_watch_hours"),sv=g("yt_shorts_views_90d");if(wh)$("yt-wh").value=wh.value;if(sv)$("yt-sv").value=sv.value;if(wh||sv)$("yt-m").textContent="الهدف: 4000 ساعة أو 10 مليون مشاهدة شورتس";const f=g("tiktok_followers");if(f){$("tt-f").value=f.value;$("tt-m").textContent="آخر تحديث "+new Date(f.at).toLocaleDateString("ar-BH",{day:"numeric",month:"short"})}}).catch(()=>{});}
$("ttf").addEventListener("submit",async e=>{e.preventDefault();const v=$("tt-f").value.replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[,\s٬،.]/g,"");
 if(!/^\d{1,9}$/.test(v)){$("tt-m").textContent="اكتب رقم بس";return}
 try{await call({action:"manual_set",key:"tiktok_followers",value:+v},QFN);$("tt-m").textContent="انحفظ ✓ يطلع بلوحة التحكم"}catch(x){$("tt-m").textContent=x.message}});
$("ytmf").addEventListener("submit",async e=>{e.preventDefault();const n=s=>s.replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[,\s٬،.]/g,"");const a=$("yt-wh").value.replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace("٫",".").replace(/[,\s٬،]/g,""),b=n($("yt-sv").value);
 if((a&&!/^\d{1,9}(\.\d+)?$/.test(a))||(b&&!/^\d{1,9}$/.test(b))||(!a&&!b)){$("yt-m").textContent="اكتب رقم بس";return}
 try{if(a)await call({action:"manual_set",key:"yt_watch_hours",value:+a},QFN);if(b)await call({action:"manual_set",key:"yt_shorts_views_90d",value:+b},QFN);$("yt-m").textContent="انحفظ ✓ مدير الأرباح يحسب منه كل سبت"}catch(x){$("yt-m").textContent=x.message}});
function thumb(u){const m=u.match(/^(https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/)(thumb\/)?([0-9a-f]\/[0-9a-f]{2}\/)([^/]+)(\/[^/]+)?$/);return m?`${m[1]}thumb/${m[3]}${m[4]}/330px-${m[4]}`:u}
async function loadHeld(){let r;try{r=await call({action:"held"},QFN)}catch(e){return}
 if(!r.held.length){$("hp").hidden=true;return}$("hp").hidden=false;
 $("hpl").innerHTML=r.held.map((h,i)=>`<div data-css="background:var(--bg2);border:1px solid var(--line);border-radius:14px;padding:12px 14px;display:grid;gap:8px">
  <b>${esc(h.id)} · ${esc(h.caption.replace(/\s*#\S+/g,"").slice(0,70))}</b>
  ${h.uploads.length?`<div class="row" data-css="gap:8px">${h.uploads.map(u=>`<a href="${eu(u.url)}" target="_blank" rel="noopener"><img src="${eu(u.url)}" alt="صورة مرفوعة" width="72" height="72" data-css="object-fit:cover;border-radius:10px"></a><span class="hint">${u.status==="new"?"⏳ تنتظر النشر اليومي":u.status==="used"?"✓ انستخدمت":"✗ ما تنفع"}</span>`).join("")}</div>`:""}
  ${(h.candidates||[]).length?`<div class="hint">صور مقترحة برخصة مفتوحة. افتح الصورة وتأكد إنها نفس الشي قبل ما تختارها:</div>
  <div data-css="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${h.candidates.map((c,j)=>`<div data-css="display:grid;gap:4px;min-width:0">
   <a href="${eu(c.page)}" target="_blank" rel="noopener"><img src="${eu(thumb(c.image))}" alt="${esc(c.title)}" loading="lazy" data-css="width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;background:var(--line)"></a>
   <span class="hint" data-css="font-size:.75rem;overflow-wrap:anywhere">${esc(c.credit)}</span>
   <button class="btn2" type="button" data-hp="${i}:${j}">استخدم هذي</button></div>`).join("")}</div>
  <div class="hint">أو ارفع صورتك:</div>`:""}
  <label class="f">الصورة<input type="file" accept="image/jpeg,image/png,image/webp" data-hf="${i}"></label>
  <label class="f">مين صورها؟<input type="text" maxlength="120" data-hc="${i}" value="صورة: شنو السالفة"></label>
  <label class="tog"><input type="checkbox" data-hr="${i}"> صورتها بنفسي أو عندي حق استخدامها</label>
  <div class="row"><button class="btn2" type="button" data-hu="${i}">ارفع</button></div></div>`).join("");
 $("hpl").querySelectorAll("[data-hp]").forEach(b=>b.addEventListener("click",async()=>{const [i,j]=b.dataset.hp.split(":").map(Number),m=$("hpm");
  $("hpl").querySelectorAll("[data-hp]").forEach(x=>x.disabled=true);m.className="msg";m.textContent="جاري جلب الصورة…";
  try{await call({action:"photo_pick",id:r.held[i].id,i:j},QFN);m.className="msg ok";m.textContent="انحفظت ✓ النشر اليومي بيسوي الفيديو";loadHeld()}catch(e){m.className="msg err";m.textContent=e.message||"ما انحفظت";$("hpl").querySelectorAll("[data-hp]").forEach(x=>x.disabled=false)}}));
 $("hpl").querySelectorAll("[data-hu]").forEach(b=>b.addEventListener("click",async()=>{const i=b.dataset.hu,h=r.held[+i],f=$("hpl").querySelector(`[data-hf="${i}"]`).files[0],cr=$("hpl").querySelector(`[data-hc="${i}"]`).value.trim(),ok=$("hpl").querySelector(`[data-hr="${i}"]`).checked,m=$("hpm");m.className="msg err";
  if(!f){m.textContent="اختار صورة";return}if(f.size>15*1024*1024){m.textContent="الصورة أكبر من 15 ميقا";return}if(!ok){m.textContent="لازم تأكد إن عندك حق الصورة";return}if(cr.length<2){m.textContent="اكتب مين صورها";return}
  b.disabled=true;m.className="msg";m.textContent="جاري الرفع…";
  try{const u=await call({action:"photo_url",id:h.id,type:f.type},QFN);const {error}=await SB.storage.from("salfa-photos").uploadToSignedUrl(u.path,u.token,f,{contentType:f.type});if(error)throw error;
   await call({action:"photo_done",id:h.id,path:u.path,credit:cr},QFN);m.className="msg ok";m.textContent="انرفعت ✓ النشر اليومي بيسوي الفيديو";loadHeld()}catch(e){m.className="msg err";m.textContent=e.message||"ما انرفعت"}finally{b.disabled=false}}))}
async function load(){$("gerr").textContent="";$("conn").hidden=true;$("setup").hidden=true;try{S=await call({action:"state"})}catch(e){if(e.message==="SETUP"){$("setup").hidden=false;$("f").hidden=true;$("miss").innerHTML=(e.missing||[]).map(k=>`<li><code>${esc(k)}</code></li>`).join("");return}if(e.message==="هالصفحة لصاحب القناة بس"&&getTS()){try{localStorage.removeItem("salfa_session")}catch(x){}boot();return}if(e.message==="NOT_CONNECTED"){$("conn").hidden=false;$("f").hidden=true;$("nick").textContent="شنو السالفة؟";$("av").innerHTML='<img src="assets/icon-96.png" alt="">';loadTI();loadBuffer();loadAQ();loadHY();loadIG();loadGen();loadUp();loadComments();loadManual();loadHeld();loadInbox();loadIdeas();loadHits();loadAdmins();return}$("gerr").textContent=e.message;return}
 const c=S.creator;$("nick").textContent=c.creator_nickname||"";$("user").textContent=c.creator_username?"@"+c.creator_username:"";
 $("av").innerHTML=c.creator_avatar_url?`<img src="${eu(c.creator_avatar_url)}" alt="">`:"؟";
 let locked=false;for(const k of ["comment","duet","stitch"]){const d=!!c[k+"_disabled"];$("c-"+k).disabled=d;$("t-"+k).setAttribute("aria-disabled",d);locked=locked||d}$("lockhint").hidden=!locked;
 renderHistory(S.history||[]);loadTI();loadBuffer();loadAQ();loadHY();loadIG();loadComments();loadManual();loadHeld();loadAdmins();loadInbox();loadIdeas();loadHits();$("dr").hidden=!S.drafts;show()}
async function startTT(errEl){const a=new Uint8Array(24);crypto.getRandomValues(a);const st="studio-"+Array.from(a,b=>"abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"[b%62]).join("");
 try{sessionStorage.setItem("tt_state",st)}catch(e){}try{const j=await call({action:"auth_url",state:st});location.href=j.url}catch(e){errEl.className="msg err";errEl.textContent=e.message==="SETUP"?"الإعداد ما خلص: ناقص "+(e.missing||[]).join("، "):e.message}}
// supabase-js runs onAuthStateChange callbacks while it holds its auth lock: awaiting any SB.auth call inside one
// deadlocks the page. So the callback only hands over its session, outside the lock, and boot() runs one at a time.
let BOOTING=null,BOOTAGAIN=false;
function boot(given){if(BOOTING){BOOTAGAIN=true;return BOOTING}
 BOOTING=boot1(given).catch(e=>{$("lm").className="msg err";$("lm").textContent="ما قدرت أكمل الدخول: "+e.message}).finally(()=>{BOOTING=null;if(BOOTAGAIN){BOOTAGAIN=false;boot()}});return BOOTING}
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error("انتهت المهلة")),ms))]);
async function boot1(given){
 const u=new URLSearchParams(location.search),code=u.get("tt_code"),st=u.get("tt_state");
 if(code){window.history.replaceState(null,"",location.pathname);let saved=null;try{saved=sessionStorage.getItem("tt_state")}catch(e){}
  if(!saved||saved!==st){$("lm").className="msg err";$("lm").textContent="رابط الدخول غير صالح، جرّب مرة ثانية."}
  else{try{const j=await call({action:"login",code});try{localStorage.setItem("salfa_session",j.session);sessionStorage.removeItem("tt_state")}catch(e){}}catch(e){$("lm").className="msg err";$("lm").textContent=e.message}}}
 let session=given;if(session===undefined){try{session=(await withTimeout(SB.auth.getSession(),8000)).data.session}catch(e){session=null}}const ok=!!getTS()||!!session;$("login").hidden=ok;$("app").hidden=!ok;if(ok)load()}
$("ttl").addEventListener("click",()=>startTT($("lm")));
$("ytl").addEventListener("click",async()=>{const {error}=await SB.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname,queryParams:{prompt:"select_account"}}});
 if(error){$("lm").className="msg err";$("lm").textContent=/provider is not enabled|Unsupported provider/i.test(error.message)?"دخول يوتيوب ما تفعّل للحين في Supabase.":("ما اشتغل: "+error.message)}});
$("cb").addEventListener("click",()=>startTT($("gerr")));
$("lf").addEventListener("submit",async e=>{e.preventDefault();const em=$("em").value.trim();if(!em){$("lm").textContent="اكتب الإيميل";return}if($("lb").disabled)return;$("lb").disabled=true;
 const {error}=await SB.auth.signInWithOtp({email:em,options:{emailRedirectTo:location.origin+location.pathname,shouldCreateUser:false}});
 $("lm").className="msg "+(error?"err":"ok");$("lm").textContent=error?("ما انرسل: "+error.message):"انرسل. افتح آخر إيميل وصلك واضغط الرابط. الرابط يشتغل مرة وحدة.";
 let n=60;const t=setInterval(()=>{n--;$("lb").textContent=n>0?("انتظر "+n+" ثانية"):"أرسل رابط الدخول";if(n<=0){clearInterval(t);$("lb").disabled=false}},1000)});
(function(){const h=new URLSearchParams(location.hash.slice(1)),q=new URLSearchParams(location.search);const err=h.get("error_description")||q.get("error_description");if(err){$("lm").className="msg err";$("lm").textContent="الرابط ما اشتغل ("+err.replace(/\+/g," ")+"). أرسل رابط جديد وافتح آخر إيميل بس.";}})();
$("out").addEventListener("click",async()=>{try{localStorage.removeItem("salfa_session")}catch(e){}await SB.auth.signOut();boot()});
$("f").addEventListener("input",e=>{if(e.target.id!=="pick")refresh()});
$("pick").addEventListener("change",e=>show(e.target.value));
const MS={new:"جديدة",seen:"انقرت",done:"خلصت"};
// DW-159 م1: YouTube queue (salfa-yt-publish)
const YTFN="https://frowdhbazytcmwhrlnmv.supabase.co/functions/v1/salfa-yt-publish";
const YCFN="https://frowdhbazytcmwhrlnmv.supabase.co/functions/v1/salfa-yt-connect";
const YCMSG={connected:["ok","✅ انربطت القناة. الرفع لها يبدأ من الطابور."],cancelled:["err","انلغى الربط."],expired:["err","الرابط انتهى (10 دقايق). اضغط «اربط» مرة ثانية."],failed:["err","قوقل ما عطانا الإذن. جرّب مرة ثانية."],nochannel:["err","الحساب اللي اخترته ما فيه قناة يوتيوب."],wrongchannel:["err","اخترت قناة غير المربوطة قبل. اختار نفس القناة."]};
async function ytConnect(slug,b){b.disabled=true;try{const r=await call({action:"start",channel:slug},YCFN);location.href=r.url}catch(e){b.disabled=false;const m=$("yqM");m.className="msg err";m.textContent=e.message==="unauthorized"?"لازم تسجّل دخول بحساب المالك (مو جلسة تيك توك).":e.message}}
const YTS={queued:"⏳ بالطابور",uploading:"⬆️ يترفع",done:"✅ ترفع",failed:"❌ فشل",paused:"⏸ موقّف"};
const bhT=d=>d?new Date(d).toLocaleString("ar-BH",{timeZone:"Asia/Bahrain",weekday:"short",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}):"بدون موعد (غير مدرج)";
const ytSt=x=>x.status==="done"&&x.publish_at&&new Date(x.publish_at)>new Date()?"📅 مجدول بيوتيوب":x.status==="done"&&!x.publish_at&&x.yt_publish_at===null&&x.video_id?"🔒 مرفوع بدون موعد":x.status==="queued"&&x.hold_until&&new Date(x.hold_until)>new Date()?"🔎 ينتظر تشييك "+bhT(x.hold_until):YTS[x.status]||x.status;
let YQCH="all";
function ytRow(x){const pct=x.bytes_total?Math.round(100*x.bytes_sent/x.bytes_total):0;
 const b=x.status==="queued"||x.status==="uploading"?`<button class="btn3" type="button" data-y="${esc(x.id)}" data-a="pause">إيقاف</button>`:x.status==="paused"?`<button class="btn3" type="button" data-y="${esc(x.id)}" data-a="resume">كمّل</button>`:x.status==="failed"?`<button class="btn3" type="button" data-y="${esc(x.id)}" data-a="retry">أعد المحاولة</button>`:"";
 const link=x.video_id?` · <a href="https://studio.youtube.com/video/${esc(x.video_id)}/edit" target="_blank" rel="noopener">افتح بـ Studio</a>`:"";
 return `<li class="sbox" data-css="display:grid;gap:4px;padding:10px 12px"><b>${x.channel==="seerat"?"🕌 ":"🎬 "}${esc(x.title)}</b><small class="hint">${esc(ytSt(x))} · ${esc(bhT(x.publish_at))} · ${esc(({episode:"حلقة",short:"شورت",podcast:"بودكاست",trailer:"إعلان"})[x.kind]||x.kind)}${x.status==="uploading"?" · "+pct+"%":""}${link}</small>${x.channel==="seerat"&&!x.islamic_ok&&x.status!=="done"?'<small class="msg err" data-css="margin:0">⏳ ينتظر المراجعة الشرعية قبل الرفع</small>':""}${x.error?`<small class="msg err" data-css="margin:0">${esc(x.error)}</small>`:""}${b?`<div>${b}</div>`:""}</li>`}
async function loadYT(body){const m=$("yqM");try{if(body){await call(body,YTFN)}const r=await call({action:"list"},YTFN);const js=(r.jobs||[]).filter(x=>YQCH==="all"||x.channel===YQCH);
 const chs=r.channels||[];$("yqCh").innerHTML=[{slug:"all",name:"الكل",connected:true}].concat(chs).map(c=>`<button type="button" class="btn3" data-ch="${esc(c.slug)}" aria-pressed="${YQCH===c.slug}" data-css="${YQCH===c.slug?"font-weight:700;text-decoration:underline":""}">${esc(c.name)}${c.connected?"":" · ⚠️ مو مربوطة"}</button>`).join("")+(r.upload_budget?`<span class="hint" data-css="align-self:center">رفعات اليوم: ${esc(r.uploads_today)}/${esc(r.upload_budget)}</span>`:"");
 $("yqConn").innerHTML=chs.map(c=>`<div class="row" data-css="gap:8px;align-items:center;justify-content:space-between"><span>${c.islamic?"🕌":"🎬"} <b>${esc(c.name)}</b> <small class="hint">${c.connected?"✅ مربوطة"+(c.yt_title?" · "+esc(c.yt_title):""):"⚠️ مو مربوطة"}</small></span><button type="button" class="btn3" data-conn="${esc(c.slug)}">${c.connected?"أعد الربط":"🔗 اربط القناة"}</button></div>`).join("");
 document.querySelectorAll("#yqConn [data-conn]").forEach(b=>b.addEventListener("click",()=>ytConnect(b.dataset.conn,b)));
 document.querySelectorAll("#yqCh [data-ch]").forEach(b=>b.addEventListener("click",()=>{YQCH=b.dataset.ch;loadYT()}));
 const open=js.filter(x=>x.status!=="done");$("tcy").textContent=open.length||"";
 $("yqL").innerHTML=js.length?js.filter(x=>x.status!=="done"||(x.publish_at&&new Date(x.publish_at)>new Date())).concat(js.filter(x=>x.status==="done"&&!(x.publish_at&&new Date(x.publish_at)>new Date())).slice(-6)).map(ytRow).join(""):'<li class="hint">الطابور فاضي.</li>';
 const age=r.last_run?(Date.now()-new Date(r.last_run))/36e5:null;const l=$("yqLast");
 l.textContent=r.last_run?"آخر تشغيل: "+bhT(r.last_run)+(age>12&&open.length?" · ⚠️ ما اشتغل من أكثر من 12 ساعة":""):"ما اشتغل بعد";l.className=age>12&&open.length?"msg err":"hint";
 document.querySelectorAll("#yqL [data-y]").forEach(b=>b.addEventListener("click",()=>{b.disabled=true;loadYT({action:b.dataset.a,id:Number(b.dataset.y)})}));
 if(body){m.className="msg ok";m.textContent="تم."}}catch(e){m.className="msg err";m.textContent=e.message==="unauthorized"?"لازم تسجّل دخول بحساب المالك (مو جلسة تيك توك).":e.message}}
$("yqR").addEventListener("click",()=>loadYT());
(function(){const m=/^#yt-(\w+)$/.exec(location.hash);if(!m||!YCMSG[m[1]])return;history.replaceState(null,"",location.pathname);const t=()=>{tab("tp-yt");const x=$("yqM");x.className="msg "+YCMSG[m[1]][0];x.textContent=YCMSG[m[1]][1]};if(document.readyState==="complete")setTimeout(t,800);else addEventListener("load",()=>setTimeout(t,800))})();
const RVFN="https://frowdhbazytcmwhrlnmv.supabase.co/functions/v1/salfa-review";
let RV=null,RVU=null,RVN=[],RVP=null,RVPX=1,RVIN=null,RVOUT=null,RVSEL=null,RVRAF=0;
const rvf=t=>{t=Math.max(0,t||0);const m=Math.floor(t/60),x=t-m*60;return m+":"+(x<10?"0":"")+x.toFixed(1)};
const rvMsg=(c,t)=>{const x=$("rvM");x.className="msg "+(c||"");x.textContent=t||""};
const RVST={open:"مفتوحة",fixed:"✅ تصلّحت",wontfix:"ما راح تتصلّح"};const rvS=x=>RVST.hasOwnProperty(x)?x:"open";
async function loadRV(){const sel=$("rvSel");try{const j=await call({action:"list"},RVFN);const rs=j.reviews||[];{const n=rs.reduce((a,r)=>a+(r.open||0),0);$("tcr").textContent=n||"";if($("td-rv"))$("td-rv").textContent=String(n)}
 if(!rs.length){sel.innerHTML='<option value="">ما فيه فيديو للمراجعة بعد</option>';return}
 const keep=sel.value||(RV&&String(RV.id))||String(rs[0].id);sel.innerHTML=rs.map(r=>'<option value="'+(+r.id)+'">'+esc(r.title)+(r.open?" · "+esc(r.open)+" مفتوحة":"")+'</option>').join("");
 sel.value=rs.some(r=>String(r.id)===keep)?keep:String(rs[0].id);if(!RV||String(RV.id)!==sel.value)await openRV(sel.value)}catch(e){rvMsg("bad",e.message)}}
async function openRV(id){if(!id)return;rvMsg("","يحمّل…");try{const j=await call({action:"get",id:+id},RVFN);RV=j.review;RVU=j.urls||{};RVN=j.notes||[];RVP=null;RVIN=RVOUT=null;RVSEL=null;
 const v=$("rvV");v.src=RVU["video.mp4"]||"";if(RVU["peaks.json"])fetch(RVU["peaks.json"]).then(r=>r.json()).then(p=>{RVP=p;rvWave()}).catch(()=>{});
 rvFit();rvBuild();rvNotes();rvMsg("","")}catch(e){rvMsg("bad",e.message)}}
function rvFit(){const w=$("rvTL").clientWidth-2;RVPX=RV&&RV.duration?Math.max(.3,w/RV.duration):1}
function rvBuild(){const IN=$("rvIn");if(!RV){IN.innerHTML="";return}const D=RV.duration,W=Math.max(1,Math.round(D*RVPX));IN.style.width=W+"px";
 const steps=[1,2,5,10,15,30,60,120,300,600];const st=steps.find(x=>x*RVPX>=64)||600;let h='<div class="rvrow rvrul" id="rvRul">';for(let t=0;t<=D;t+=st)h+='<span data-css="left:'+(t*RVPX)+'px">'+rvf(t).replace(/\.0$/,"")+'</span>';h+="</div>";
 if(RVU["sprite.jpg"]){const ev=RV.thumb_every||2,cols=RV.thumb_cols||20,n=Math.ceil(D/ev),dw=80,dh=45,k=Math.max(1,Math.ceil(dw/(ev*RVPX)));h+='<div class="rvrow rvth">';
  for(let i=0;i<n;i+=k){const x=i*ev*RVPX,w=Math.min(k*ev*RVPX,W-x);h+='<i data-css="left:'+x+'px;width:'+w+'px;background-image:url(\''+esc(encodeURI(decodeURI(RVU["sprite.jpg"]))).replace(/'/g,'%27')+'\');background-size:'+(cols*dw)+'px auto;background-position:-'+((i%cols)*dw)+'px -'+(Math.floor(i/cols)*dh)+'px"></i>'}h+="</div>"}
 (RV.tracks||[]).forEach((tr,ti)=>{h+='<div class="rvrow rvtr'+(ti===0&&(RV.tracks||[]).length>1?" g":"")+'" title="'+esc(tr.name||"")+'">';(tr.items||[]).forEach(it=>{const x=it.t*RVPX,w=Math.max(2,(it.end-it.t)*RVPX-1);h+='<b data-css="left:'+x+'px;width:'+w+'px" title="'+esc(it.label)+" · "+rvf(it.t)+'">'+(w>24?esc(it.label):"")+'</b>'});h+="</div>"});
 h+='<div class="rvrow rvwv"><canvas id="rvWv"></canvas></div><div class="rvrow rvnt" id="rvNt"></div><div class="rvrg" id="rvRg" hidden></div><div class="rvph" id="rvPh"></div>';
 IN.innerHTML=h;rvWave();rvPins();rvRange();rvHead();
 $("rvRul").addEventListener("pointerdown",e=>{e.preventDefault();const r=$("rvRul");r.setPointerCapture(e.pointerId);const mv=ev=>rvSeekX(ev.clientX);mv(e);r.addEventListener("pointermove",mv);r.addEventListener("pointerup",()=>r.removeEventListener("pointermove",mv),{once:true})})}
function rvWave(){const c=$("rvWv");if(!c||!RV)return;const W=Math.max(1,Math.round(RV.duration*RVPX)),cw=Math.min(W,16000);c.width=cw;c.height=80;c.style.width=W+"px";const g=c.getContext("2d");g.clearRect(0,0,cw,80);
 if(!RVP||!RVP.length)return;g.fillStyle=getComputedStyle(document.documentElement).getPropertyValue("--ac").trim()||"#f5c542";const n=RVP.length;for(let x=0;x<cw;x++){const v=RVP[Math.min(n-1,Math.floor(x/cw*n))]||0;const hh=Math.max(1,v*76);g.fillRect(x,40-hh/2,1,hh)}}
function rvPins(){const r=$("rvNt");if(!r)return;r.innerHTML=RVN.map(n=>'<b data-id="'+(+n.id)+'" class="'+rvS(n.status)+(RVSEL===n.id?" sel":"")+'" data-css="left:'+(n.t*RVPX)+'px;'+(n.t_end!=null?"width:"+Math.max(10,(n.t_end-n.t)*RVPX)+"px;transform:none":"")+'" title="'+esc(rvf(n.t)+" · "+n.text)+'"></b>').join("");
 r.querySelectorAll("b").forEach(b=>b.addEventListener("click",e=>{e.stopPropagation();rvPick(+b.dataset.id,true)}))}
function rvRange(){const g=$("rvRg");if(!g)return;if(RVIN==null){g.hidden=true;$("rvAdd").textContent="📌 ملاحظة هني";return}const a=RVIN,b=RVOUT!=null?RVOUT:$("rvV").currentTime;const lo=Math.min(a,b),hi=Math.max(a,b);g.hidden=false;g.style.left=lo*RVPX+"px";g.style.width=Math.max(2,(hi-lo)*RVPX)+"px";
 $("rvAdd").textContent=RVOUT!=null?"📌 ملاحظة على "+rvf(lo)+"–"+rvf(hi):"📌 ملاحظة هني"}
function rvHead(){const v=$("rvV"),ph=$("rvPh");const t=v.currentTime||0;if(ph)ph.style.left=t*RVPX+"px";$("rvT").textContent=rvf(t)+" / "+rvf(RV?RV.duration:0);if(RVIN!=null&&RVOUT==null)rvRange();
 if(!v.paused&&ph){const tl=$("rvTL"),x=t*RVPX;if(x<tl.scrollLeft+20||x>tl.scrollLeft+tl.clientWidth-40)tl.scrollLeft=x-tl.clientWidth*.25}}
function rvLoop(){rvHead();if(!$("rvV").paused)RVRAF=requestAnimationFrame(rvLoop)}
function rvSeek(t){const v=$("rvV");if(!RV)return;v.currentTime=Math.max(0,Math.min(RV.duration-.05,t));rvHead()}
function rvSeekX(cx){const r=$("rvIn").getBoundingClientRect();rvSeek((cx-r.left)/RVPX)}
function rvPick(id,seek){RVSEL=id;const n=RVN.find(x=>x.id===id);if(n&&seek)rvSeek(n.t);rvPins();rvNotes();const li=document.querySelector('#rvL li[data-id="'+id+'"]');if(li)li.scrollIntoView({block:"nearest",behavior:"smooth"})}
function rvNotes(){const L=$("rvL");const open=RVN.filter(n=>n.status==="open").length;$("tcr").textContent=open||"";
 if(!RVN.length){L.innerHTML='<li><p class="hint" data-css="grid-column:1/-1">ما فيه ملاحظات على هالنسخة.</p></li>';return}
 L.innerHTML=RVN.map(n=>'<li data-id="'+(+n.id)+'" class="'+rvS(n.status)+(RVSEL===n.id?" sel":"")+'"><button type="button" class="tc2" data-seek="'+(+n.id)+'">▶ '+rvf(n.t)+(n.t_end!=null?"–"+rvf(n.t_end):"")+'</button><p>'+esc(n.text)+' <span class="hint">· '+RVST[rvS(n.status)]+'</span></p>'+(n.reply?'<p class="rp">↳ كلود: '+esc(n.reply)+'</p>':"")+
  '<div class="ac"><button type="button" class="btn3" data-st="'+(+n.id)+'">'+(n.status==="open"?"✅ تصلّحت":"↩️ ارجعها مفتوحة")+'</button><button type="button" class="btn3" data-del="'+(+n.id)+'">🗑️ احذف</button></div></li>').join("");
 L.querySelectorAll("[data-seek]").forEach(b=>b.addEventListener("click",()=>rvPick(+b.dataset.seek,true)));
 L.querySelectorAll("[data-st]").forEach(b=>b.addEventListener("click",async()=>{const n=RVN.find(x=>x.id===+b.dataset.st);const ns=n.status==="open"?"fixed":"open";b.disabled=true;try{await call({action:"note_status",id:n.id,status:ns},RVFN);n.status=ns;rvNotes();rvPins()}catch(e){rvMsg("bad",e.message);b.disabled=false}}));
 L.querySelectorAll("[data-del]").forEach(b=>b.addEventListener("click",async()=>{if(!b.dataset.sure){b.dataset.sure="1";b.textContent="متأكد؟ اضغط مرة ثانية";setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent="🗑️ احذف"}},3000);return}
  const id=+b.dataset.del;b.disabled=true;try{await call({action:"note_delete",id},RVFN);RVN=RVN.filter(x=>x.id!==id);rvNotes();rvPins()}catch(e){rvMsg("bad",e.message);b.disabled=false}}))}
async function rvAdd(){if(!RV)return;const tx=$("rvTx").value.trim();if(!tx){rvMsg("bad","اكتب شنو يتصلّح أول");$("rvTx").focus();return}
 const v=$("rvV");let t=RVIN!=null?RVIN:v.currentTime,te=RVIN!=null&&RVOUT!=null?RVOUT:null;if(te!=null&&te<t){const k=t;t=te;te=k}if(te!=null&&Math.abs(te-t)<.05)te=null;
 $("rvAdd").disabled=true;try{const j=await call({action:"note",review_id:RV.id,t:+t.toFixed(2),t_end:te==null?null:+te.toFixed(2),text:tx},RVFN);RVN.push(j.note);RVN.sort((a,b)=>a.t-b.t);$("rvTx").value="";RVIN=RVOUT=null;RVSEL=j.note.id;rvRange();rvPins();rvNotes();rvMsg("ok","انحفظت على "+rvf(t)+" ✓")}
 catch(e){rvMsg("bad",e.message)}finally{$("rvAdd").disabled=false}}
(function(){const v=$("rvV");v.addEventListener("play",()=>{cancelAnimationFrame(RVRAF);rvLoop()});v.addEventListener("pause",rvHead);v.addEventListener("seeked",rvHead);v.addEventListener("loadedmetadata",rvHead);
 $("rvSel").addEventListener("change",e=>openRV(e.target.value));$("rvIn").addEventListener("click",e=>{if(e.target.closest(".rvrul"))return;rvSeekX(e.clientX)});
 $("rvPl").addEventListener("click",()=>v.paused?v.play():v.pause());$("rvB").addEventListener("click",()=>rvSeek(v.currentTime-1));$("rvF").addEventListener("click",()=>rvSeek(v.currentTime+1));
 const setI=()=>{RVIN=v.currentTime;RVOUT=null;rvRange();rvMsg("","بداية المقطع "+rvf(RVIN)+"، روح للنهاية واضغط «نهاية ⟧» (O)")},setO=()=>{if(RVIN==null){rvMsg("bad","حدد البداية أول (I)");return}RVOUT=v.currentTime;rvRange();rvMsg("","المقطع جاهز، اكتب الملاحظة");$("rvTx").focus()};
 $("rvI").addEventListener("click",setI);$("rvO").addEventListener("click",setO);
 const zm=f=>{if(!RV)return;const tl=$("rvTL"),c=(tl.scrollLeft+tl.clientWidth/2)/RVPX;const min=Math.max(.3,(tl.clientWidth-2)/RV.duration);RVPX=Math.min(80,Math.max(min,RVPX*f));rvBuild();tl.scrollLeft=c*RVPX-tl.clientWidth/2};
 $("rvZi").addEventListener("click",()=>zm(1.6));$("rvZo").addEventListener("click",()=>zm(1/1.6));
 $("rvFm").addEventListener("submit",e=>{e.preventDefault();rvAdd()});$("rvTx").addEventListener("focus",()=>v.pause());
 $("rvTx").addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey)){e.preventDefault();rvAdd()}});
 addEventListener("resize",()=>{if(RV&&$("app").dataset.tab==="tp-rv"){rvFit();rvBuild()}});
 document.addEventListener("keydown",e=>{if($("app").dataset.tab!=="tp-rv"||!RV||e.altKey||e.ctrlKey||e.metaKey)return;const tg=e.target;if(tg&&(tg.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))){if(e.key==="Escape")tg.blur();return}
  const k=e.key;if(k===" "||k==="k"||k==="K"){e.preventDefault();v.paused?v.play():v.pause()}else if(k==="ArrowRight"){e.preventDefault();rvSeek(v.currentTime+(e.shiftKey?5:1))}else if(k==="ArrowLeft"){e.preventDefault();rvSeek(v.currentTime-(e.shiftKey?5:1))}
  else if(k==="."){rvSeek(v.currentTime+1/30)}else if(k===","){rvSeek(v.currentTime-1/30)}else if(k==="i"||k==="I"){setI()}else if(k==="o"||k==="O"){setO()}else if(k==="m"||k==="M"){e.preventDefault();v.pause();$("rvTx").focus()}else if(k==="Escape"){RVIN=RVOUT=null;rvRange();rvMsg("","")}})})();
function tab(t){$("app").dataset.tab=t;document.querySelectorAll(".tabs3 button").forEach(b=>b.setAttribute("aria-selected",b.dataset.t===t));try{localStorage.setItem("salfa_tab",t)}catch(e){}if(t==="tp-yt"){loadYT();loadKits()}if(t==="tp-rv")loadRV();if(t==="tp-cmt")loadComments()}
document.querySelectorAll(".tabs3 button").forEach(b=>b.addEventListener("click",()=>tab(b.dataset.t)));
try{const t=localStorage.getItem("salfa_tab");if(t)tab(t)}catch(e){}
const PN=p=>({"/":"الرئيسية","/episodes.html":"الحلقات","/ideas.html":"أفكار الحلقات","/contact.html":"تواصل","/search.html":"بحث","/dashboard.html":"لوحة التحكم","/about.html":"من نحن","/office.html":"المكتب","/studio.html":"صفحة النشر","/en.html":"English"})[p]||p.replace(/^\//,"");
let TN=null;async function titles(){if(TN)return TN;TN={};try{const [e,sh]=await Promise.all(["data/episodes.json","data/shorts.json"].map(u=>fetch(u).then(r=>r.ok?r.json():[]).catch(()=>[])));
 e.forEach(x=>TN["/episode-"+x.id.toLowerCase()+".html"]=x.title);sh.forEach(x=>TN["/short-"+x.id.toLowerCase()+".html"]="شورت: "+x.title)}catch(x){}return TN}
async function loadHits(){try{const [j,tn]=await Promise.all([call({action:"hits"}),titles()]);$("hitn").textContent=j.total+" زيارة";const mx=Math.max(1,...j.days.map(d=>d.hits));
 $("hitd").innerHTML=j.days.map(d=>`<div title="${esc(d.day)}: ${esc(d.hits)}" data-css="flex:1;background:var(--ac);opacity:.85;border-radius:4px 4px 0 0;height:${Math.max(4,Math.round(d.hits/mx*56))}px"></div>`).join("");
 $("hitl").innerHTML=j.pages.length?j.pages.map(x=>`<li><span data-css="display:inline-block;min-width:3.5em;font-variant-numeric:tabular-nums;color:var(--ac)">${esc(x.hits)}</span>${esc(tn[x.path]||PN(x.path))}</li>`).join(""):"<li class='hint'>ما في زيارات للحين.</li>"}catch(e){$("hitl").innerHTML="<li class='hint'>ما قدرنا نجيب الأرقام: "+esc(e.message)+"</li>"}}
const IS={pending:"تنطر موافقتك",open:"منشورة",planned:"بنسويها",done:"انتشرت"};
let PUBL=null;async function loadPubAll(){if(PUBL)return PUBL;const out=[];for(const f of ["feed-shorts.xml","feed.xml"]){try{const x=await (await fetch(f,{cache:"no-store"})).text();new DOMParser().parseFromString(x,"text/xml").querySelectorAll("item > title").forEach(t=>out.push(t.textContent))}catch(e){}}return PUBL=out}
function ideaDups(ideas,pub){const R={},W=ideas.map(x=>words(x.title+" "+(x.details||"").slice(0,80))),P=pub.map(words);
 const sim=(a,b)=>{let n=0;a.forEach(w=>{if(b.has(w))n++});return n>=2&&n/Math.min(a.size,b.size)>=0.5};
 ideas.forEach((x,i)=>{if(x.status==="done"||x.status==="rejected")return;for(let j=0;j<P.length;j++)if(sim(W[i],P[j])){R[x.id]="انتشر قبل: "+pub[j].slice(0,45);return}
  for(let j=0;j<i;j++)if(sim(W[i],W[j])){R[x.id]="يشبه فكرة: "+ideas[j].title.slice(0,45);return}});return R}
async function loadIdeas(){try{const j=await call({action:"ideas"});const a=j.ideas||[];const ord={pending:0,open:1,planned:2,done:3};a.sort((x,y)=>ord[x.status]-ord[y.status]||y.votes-x.votes);const DI=ideaDups(a,await loadPubAll());
 const np=a.filter(x=>x.status==="pending").length;$("idn").textContent=np+" تنطر موافقتك";$("tci").textContent=np||"";
 const btn=(x,st,t)=>`<button class="btn3" type="button" data-iid="${esc(x.id)}" data-ist="${esc(st)}">${t}</button>`;
 $("idl").innerHTML=a.length?a.map(x=>`<div class="note" data-css="display:grid;gap:6px"><div class="row" data-css="justify-content:space-between"><b>${esc(x.title)}${DI[x.id]?` <span class="wb" title="${esc(DI[x.id])}">🔁 ${esc(DI[x.id])}</span>`:""}</b><span class="hint">👍 ${esc(x.votes)} · ${IS[x.status]||esc(x.status)}</span></div>${x.details?`<div data-css="white-space:pre-wrap;color:var(--mut)">${esc(x.details)}</div>`:""}<div class="row">${x.status==="pending"?btn(x,"open","انشرها")+btn(x,"rejected","ارفضها"):""}${x.status==="open"?btn(x,"planned","بنسويها"):""}${x.status==="planned"?btn(x,"done","انتشرت"):""}<button class="btn3" type="button" data-iid="${esc(x.id)}" data-idel="1">احذف</button></div></div>`).join(""):"<p class='hint'>ما في أفكار للحين.</p>"}catch(e){$("idl").innerHTML="<p class='hint'>ما قدرنا نجيب الأفكار: "+esc(e.message)+"</p>"}}
$("idl").addEventListener("click",async e=>{const b=e.target.closest("button[data-iid]");if(!b)return;b.disabled=true;try{await call(b.dataset.idel?{action:"idea_set",id:b.dataset.iid,delete:true}:{action:"idea_set",id:b.dataset.iid,status:b.dataset.ist});loadIdeas()}catch(x){b.disabled=false}});
async function loadInbox(){try{const j=await call({action:"messages"});const m=(j.messages||[]).slice().sort((a,b)=>(b.message.startsWith("[تصحيح")-a.message.startsWith("[تصحيح"))||(a.status==="done")-(b.status==="done"));
 const nn=m.filter(x=>x.status==="new").length;$("inbn").textContent=nn+" جديدة";$("tcm").textContent=nn||"";
 $("inbl").innerHTML=m.length?m.map(x=>`<div class="note" data-css="display:grid;gap:6px${x.status==="done"?";opacity:.6":""}"><div class="row" data-css="justify-content:space-between"><b>${esc(x.name)} · <span dir="ltr">${esc(x.contact)}</span></b><span class="hint">${new Date(x.created_at).toLocaleString("ar-BH",{dateStyle:"short",timeStyle:"short"})} · ${MS[x.status]||esc(x.status)}</span></div><div data-css="white-space:pre-wrap">${esc(x.message)}</div><div class="row">${x.status!=="done"?`<button class="btn3" type="button" data-id="${esc(x.id)}" data-st="done">علّمها خلصت</button>`:""}<button class="btn3" type="button" data-id="${esc(x.id)}" data-del="1">احذف</button></div></div>`).join(""):"<p class='hint'>ما في رسائل للحين.</p>";
 if(m.some(x=>x.status==="new"))m.filter(x=>x.status==="new").forEach(x=>call({action:"message_set",id:x.id,status:"seen"}).catch(()=>{}))}catch(e){$("inbl").innerHTML="<p class='hint'>ما قدرنا نجيب الرسائل: "+esc(e.message)+"</p>"}}
$("inbl").addEventListener("click",async e=>{const b=e.target.closest("button[data-id]");if(!b)return;b.disabled=true;try{await call(b.dataset.del?{action:"message_set",id:b.dataset.id,delete:true}:{action:"message_set",id:b.dataset.id,status:b.dataset.st});loadInbox()}catch(x){b.disabled=false}});
$("dr").addEventListener("click",async()=>{if(!cur||!cur.media)return;$("dr").disabled=true;$("msg").className="msg";$("msg").textContent="يرسل المسودة…";
 try{await call({action:"draft",id:cur.id});$("msg").className="msg ok";const m="انرسلت. افتح تطبيق تيك توك، بتلقاها بالإشعارات، وكمّل النشر من هناك.";await load();$("msg").className="msg ok";$("msg").textContent=m}catch(e){$("msg").className="msg err";$("msg").textContent=e.message}$("dr").disabled=false});
$("f").addEventListener("submit",async e=>{e.preventDefault();if($("go").disabled)return;$("go").disabled=true;$("msg").className="msg";$("msg").textContent="يرفع…";
 try{const j=await call({action:"post",id:cur.id,caption:$("cap").value,privacy:$("priv").value,allow_comment:$("c-comment").checked,allow_duet:$("c-duet").checked,allow_stitch:$("c-stitch").checked,disclose:$("disc").checked,brand_organic:$("b-own").checked,brand_content:$("b-paid").checked});
  $("msg").className="msg ok";$("msg").textContent="انرفع. تيك توك يعالج الفيديو، وممكن ياخذ كم دقيقة.";
  for(let i=0;i<20;i++){await new Promise(z=>setTimeout(z,4000));const s=await call({action:"status",publish_id:j.publish_id});if(s.status==="PUBLISH_COMPLETE"){$("msg").textContent="انتشر ✓";break}if(s.status==="FAILED"){$("msg").className="msg err";$("msg").textContent="تيك توك رفض الفيديو: "+(s.fail_reason||"");break}}
  const m=[$("msg").className,$("msg").textContent];await load();$("msg").className=m[0];$("msg").textContent=m[1]}catch(err){$("msg").className="msg err";$("msg").textContent=err.message;refresh()}});
SB.auth.onAuthStateChange((ev,session)=>{setTimeout(()=>boot(session||null),0)});setTimeout(()=>{if(!BOOTING&&$("login").hidden&&$("app").hidden)boot()},1500);
// DW-166: long episodes status (data/long-status.json, built by shno-publisher/long_status.py)
const LQS={missed:"⚠️ فاتها موعدها",ready:"✅ جاهزة",scheduled:"🗓️ مجدولة",fix:"🔧 تحتاج تصليح",uploaded:"📺 منشورة"};
(async function(){const L=$("lqL");if(!L)return;try{const r=await SALFA_FETCH("long-status.json");const j=await r.json();
 const sc=v=>v==null?"—":v;const d=x=>x?new Date(x).toLocaleDateString("ar-BH",{day:"numeric",month:"short"}):"";
 L.innerHTML=j.episodes.map(e=>`<li><b>${esc(LQS[e.status]||e.status)}</b> · ${esc(e.title)}<br><span class="hint">${e.videoId?`<a href="https://youtu.be/${esc(e.videoId)}" target="_blank" rel="noopener">على يوتيوب</a>`:`الصريح ${esc(sc(e.honest))} · الناقد ${esc(sc(e.critic))}${e.auto?"":" · الفحص الآلي ما عدّى"}${e.publishAt?" · موعدها "+esc(d(e.publishAt)):""} · ${esc(e.mb)}MB`}</span>${e.pass&&e.auto&&!e.videoId&&(e.status==="missed"||e.status==="ready")?` <button type="button" class="btn3 lqadd" data-id="${esc(e.id)}" data-t="${esc(e.title)}" data-m="${esc(e.md5||"")}">أضف للطابور (انسخ الطلب)</button>`:""}</li>`).join("")}
 catch(e){L.innerHTML='<li class="hint">ما قدرنا نقرا حالة الحلقات.</li>'}
 L.addEventListener("click",ev=>{const b=ev.target.closest(".lqadd");if(!b)return;
  const t=`أضف الحلقة «${b.dataset.t}» (${b.dataset.id}، md5 ${b.dataset.m}) لطابور يوتيوب. عدّت gate PASS (الصريح ≥9 والناقد ≥9). بدون نشر قبل موعدها.`;
  const ok=()=>{b.textContent="اننسخ الطلب ✓ الصقه لكلود"};
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,()=>{b.textContent=t});else b.textContent=t});
})();
// DW-167 r8: owner button for Web Push (salfa-push edge function; asks for confirmation, sends to every subscriber)
(function(){const F=$("pnF");if(!F)return;const PF="https://frowdhbazytcmwhrlnmv.supabase.co/functions/v1/salfa-push";
 const cnt=()=>call({action:"count"},PF).then(j=>{$("pnC").textContent=j&&j.subscribers!=null?"المشتركين بالتنبيه: "+j.subscribers:"ما قدرنا نقرا العدد."}).catch(()=>{$("pnC").textContent="ما قدرنا نقرا العدد."});
 setTimeout(cnt,2500);
 F.addEventListener("submit",async ev=>{ev.preventDefault();const t=$("pnT").value.trim(),b=$("pnB").value.trim();if(!t){$("pnM").className="msg err";$("pnM").textContent="اكتب العنوان.";return}
  if(!confirm("بيوصل التنبيه لكل المشتركين فعلياً:\n«"+t+"»\nمتأكد؟"))return;
  $("pnS").disabled=true;try{const j=await call({action:"notify",title:t,body:b,url:"/episodes.html"},PF);$("pnM").className="msg";$("pnM").textContent=j.error?"فشل: "+j.error:"انرسل لـ "+j.sent+" جهاز"+(j.removed?" (انحذف "+j.removed+" منتهي)":"");if(!j.error){$("pnT").value="";$("pnB").value=""}}
  catch(e){$("pnM").className="msg err";$("pnM").textContent=e.message}$("pnS").disabled=false;cnt()})})();
/* DW-159 m2: upload kits (team-only private file) with copy buttons */
let KITS=null;async function loadKits(){const L=$("kitL");if(!L)return;if(KITS)return;try{const r=await SALFA_FETCH("upload-kits.json");if(!r.ok)throw new Error(r.status);const d=await r.json();KITS=JSON.parse(d.body||"[]")}catch(e){L.innerHTML='<li class="hint">ما قدرت أحمّل ملفات الرفع.</li>';return}
 L.innerHTML=KITS.length?KITS.map((k,i)=>`<li><details class="sbox" data-css="padding:10px 12px"><summary><b>${esc(k.title)}</b> <small class="hint">· ${esc(k.updated)}</small></summary>${k.sections.map((s,j)=>`<div data-css="display:grid;gap:4px;margin-top:10px"><div data-css="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>${esc(s.h)}</b><button type="button" class="btn3" data-kc="${i}:${j}">📋 انسخ</button></div><pre data-css="white-space:pre-wrap;word-break:break-word;margin:0;max-height:220px;overflow:auto;font:inherit;font-size:13px">${esc(s.body)}</pre></div>`).join("")}</details></li>`).join(""):'<li class="hint">ما فيه ملفات رفع.</li>';
 L.querySelectorAll("[data-kc]").forEach(b=>b.addEventListener("click",async()=>{const [i,j]=b.dataset.kc.split(":").map(Number);const t=KITS[i].sections[j].body;try{await navigator.clipboard.writeText(t);b.textContent="✅ انتسخ"}catch(e){const p=b.closest("div").nextElementSibling;const r=document.createRange();r.selectNodeContents(p);const g=getSelection();g.removeAllRanges();g.addRange(r);b.textContent="حدد ونسخ"}setTimeout(()=>b.textContent="📋 انسخ",1800)}))}

})();

