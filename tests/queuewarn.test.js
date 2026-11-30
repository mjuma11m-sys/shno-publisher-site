// DW-143: cover URL + repeat warning logic from studio.src.html (node tests/queuewarn.test.js)
const fs=require("fs"),vm=require("vm"),assert=require("assert");
const s=fs.readFileSync(__dirname+"/../studio.src.html","utf8");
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
