// Copies the PUBLIC site into ios-app/www (bundled in the app, so it is not a remote-URL-only wrapper).
// Excludes owner/team pages, legacy 3D/office pages and the orphan short page. Run: node build-www.js
const fs=require("fs"),path=require("path");
const src=path.join(__dirname,".."),out=path.join(__dirname,"www");
const skip=/^(studio.*|admin-.*|office.*|hayati-office.*|building|dashboard|callback|data-deletion-admin|short-1btpk6pbgww|.*3d.*|.*floor.*)\.html$/;
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
for(const f of fs.readdirSync(src)){
  const p=path.join(src,f);
  if(f.endsWith(".html")&&!skip.test(f))fs.copyFileSync(p,path.join(out,f));
  else if(/\.(json|xml|webmanifest|ico|txt)$/.test(f)&&!/^(package|vercel)/.test(f))fs.copyFileSync(p,path.join(out,f));
}
for(const d of["assets","data","credits"]){if(fs.existsSync(path.join(src,d)))fs.cpSync(path.join(src,d),path.join(out,d),{recursive:true,filter:s=>!/(office|dashboard|team-intel|long-|publish-queue|tiktok-queue|hayati-|tokens|hold|schedule)/.test(path.basename(s))})}
fs.writeFileSync(path.join(out,"index.html"),fs.readFileSync(path.join(src,"index.html")));
console.log("www ready:",fs.readdirSync(out).length,"entries");
