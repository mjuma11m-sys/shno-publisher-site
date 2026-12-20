// DW-143: cover URL + repeat warning logic from studio.src.html (node tests/queuewarn.test.js)
const fs=require("fs"),vm=require("vm"),assert=require("assert");
const s=fs.readFileSync(__dirname+"/../assets/studio.js","utf8");
const code=s.slice(s.indexOf("// DW-143"),s.indexOf("function aqRow(x,i,mode){"));
const ctx={esc:t=>String(t)};vm.createContext(ctx);vm.runInContext(code+";this.dupScan=dupScan;this.coverUrl=coverUrl;this.dupTag=dupTag;this.getDUP=()=>DUP;",ctx);
assert.strictEqual(ctx.coverUrl({media:"https://x/media/short-177.mp4"}),"https://x/media/short-177-cover.jpg");
assert.strictEqual(ctx.coverUrl({media:"a.mp4",cover:"c.jpg"}),"c.jpg");
const items=[{id:"a",caption:"علم البحرين كان فيه 28 رأس… واليوم 5 بس. ليش؟ #البحرين"},
 {id:"b",caption:"أسبوعين وسؤال واحد غيّر البحرين سنة 1970 🇧🇭 الحلقة كاملة بالقناة"},
 {id:"c",caption:"سؤال واحد وأسبوعين غيّروا البحرين 1970"},
 {id:"d",caption:"أول فورمولا 1 بالشرق الأوسط 🏎️ #شنو_السالفة"},
 {id:"e",caption:"الرياض من الفضاء: كأس العالم 2034"}];
ctx.dupScan(items,["أول فورمولا 1 بالشرق الأوسط كانت بالبحرين 🏎️","ليش العيد الوطني 16 ديسمبر؟"]);
const D=ctx.getDUP();
assert.ok(D.b&&D.b.includes("c")&&D.c.includes("b"),"b/c similar: "+JSON.stringify(D));
assert.ok(D.d&&D.d.startsWith("يشبه منشور"),"d matches published");
assert.ok(!D.a&&!D.e,"a,e unique");
assert.strictEqual(ctx.dupTag("a"),"");
console.log("queuewarn ok",JSON.stringify(D));
// ideas: repeat warning vs published titles
{const c=s.slice(s.indexOf("let PUBL=null"),s.indexOf("async function loadIdeas(){"));vm.runInContext(c+";this.ideaDups=ideaDups;",ctx);
 const R=ctx.ideaDups([{id:1,title:"قصة أول نفط بالخليج",status:"pending"},{id:2,title:"ليش علم البحرين فيه 5 رؤوس؟",status:"open"},{id:3,title:"أول نفط بالخليج",status:"done"}],["أول نفط بالخليج طلع من البحرين 🛢️"]);
 assert.ok(R[1]&&R[1].startsWith("انتشر قبل"),JSON.stringify(R));assert.ok(!R[2]&&!R[3]);console.log("ideas ok",JSON.stringify(R))}
