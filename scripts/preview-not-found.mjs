import {existsSync,readFileSync,statSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import {resolveRoute} from '../src/routes.js';

// Vite's SPA preview normally serves the homepage with status 200 for unknown paths.
export function previewNotFoundMiddleware(output){
  return (req,res,next)=>{
    if(req.method!=='GET' && req.method!=='HEAD')return next();
    const path=new URL(req.url,'http://localhost').pathname;
    if(resolveRoute(path))return next();
    let decoded;try{decoded=decodeURIComponent(path);}catch{decoded=path;}
    const file=resolve(output,`.${decoded}`);
    if(file.startsWith(output+sep)&&existsSync(file)&&statSync(file).isFile())return next();
    res.statusCode=404;
    if((req.headers.accept || '').includes('text/html')){
      res.setHeader('Content-Type','text/html; charset=utf-8');
      return res.end(req.method==='HEAD'?'':readFileSync(resolve(output,'404.html')));
    }
    res.setHeader('Content-Type','text/plain; charset=utf-8');
    return res.end(req.method==='HEAD'?'':'Not found');
  };
}
