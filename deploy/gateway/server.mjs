import { createServer } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { readGrant, authorize } from './license.mjs';

const root = await realpath(process.env.AJF_SITE || 'html');
const grantFile = process.env.AJF_LICENSE || resolve(root,'ajf-license.json');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.woff2':'font/woff2','.txt':'text/plain','.json':'application/json','.ico':'image/x-icon','.svg':'image/svg+xml','.png':'image/png'};
const denied = '<!doctype html><html lang="en"><meta charset="utf-8"><title>AJF Framework license required</title><main><h1>AJF Framework license required</h1><p>Contact Ashkan Jalali Farahani for renewal.</p></main></html>';
createServer(async (req,res) => {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  const deny = () => res.writeHead(403,{'Content-Type':'text/html; charset=utf-8'}).end(denied);
  let token;
  try { token = await readGrant(grantFile,'ajf-ui'); } catch { return deny(); }
  if (!['GET','HEAD'].includes(req.method)) return res.writeHead(405,{Allow:'GET, HEAD'}).end();
  try {
    const path = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if (path === '/ajf-license.json' || /^\/(angular|react|vue)\/ajf-license\.json$/.test(path)) {
      return res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify(token));
    }
    let file = resolve(root,'.'+path);
    if (file !== root && !file.startsWith(root+sep)) throw Error();
    try {
      if ((await stat(file)).isDirectory()) {
        if (!path.endsWith('/')) return res.writeHead(308,{Location:new URL(req.url,'http://localhost').pathname+'/'}).end();
        file=resolve(file,'index.html');
      }
    } catch {
      const match = /^\/(angular|react|vue)\/[^.]*$/.exec(path);
      if (!match) throw Error();
      file=resolve(root,match[1],'index.html');
    }
    file=await realpath(file);
    const type=types[extname(file)];
    if (!type || !file.startsWith(root+sep)) throw Error();
    const data=await readFile(file);
    try { authorize(token,'ajf-ui'); } catch { return deny(); }
    res.writeHead(200,{'Content-Type':type}).end(data);
  } catch { res.writeHead(404).end(); }
}).listen(Number(process.env.PORT || 4180),process.env.AJF_BIND || '127.0.0.1',function(){console.log('AJF listening on',this.address().port);});
