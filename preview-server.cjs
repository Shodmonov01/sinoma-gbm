// Local-only preview server. Production still uses app.py/Vercel.
const http = require("node:http");
const path = require("node:path");
const fs = require("node:fs");
const root = __dirname;
const port = Number(process.env.PORT || 4173);
const types = {".html":"text/html;charset=utf-8",".js":"text/javascript;charset=utf-8",".json":"application/json;charset=utf-8",".css":"text/css;charset=utf-8",".png":"image/png",".jpg":"image/jpeg"};
http.createServer((req,res)=>{
  const url = new URL(req.url,"http://localhost");
  if(url.pathname === "/" && !url.search){
    res.writeHead(302,{Location:"/?demo=1&mapPreview=1"});res.end();return;
  }
  let pathname;
  try{pathname=decodeURIComponent(url.pathname);}catch{res.writeHead(400);res.end();return;}
  const name=pathname === "/" ? "index.html" : pathname.slice(1);
  const file=path.resolve(root,name);
  if(!file.startsWith(root+path.sep)||!Object.hasOwn(types,path.extname(file))){
    res.writeHead(404);res.end();return;
  }
  fs.readFile(file,(error,data)=>{
    if(error){res.writeHead(404);res.end();return;}
    res.writeHead(200,{"Content-Type":types[path.extname(file)],"Cache-Control":"no-store"});res.end(data);
  });
}).listen(port,"127.0.0.1",()=>console.log("Preview: http://127.0.0.1:"+port+"/?demo=1&mapPreview=1"));
