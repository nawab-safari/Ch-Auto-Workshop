import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {routeMeta,canonicalUrl} from './src/routes.js';
import {notFoundShell} from './scripts/not-found-shell.mjs';
import {previewNotFoundMiddleware} from './scripts/preview-not-found.mjs';
import {sitemapXml,robotsTxt,applyHomeSeo,noScriptContent} from './scripts/seo.mjs';

// Social crawlers see route-specific metadata even when they do not execute JavaScript.
function staticRouteMetadata(){let out;return {name:'static-route-metadata',apply:'build',configResolved(config){out=resolve(config.root,config.build.outDir);},async closeBundle(){
  const shell=applyHomeSeo(await readFile(resolve(out,'index.html'),'utf8'));
  const addNoScript=(html,path)=>html.replace('</body>',`${noScriptContent(path)}\n</body>`);
  await writeFile(resolve(out,'index.html'),addNoScript(shell,'/'));
  await writeFile(resolve(out,'sitemap.xml'),sitemapXml());
  await writeFile(resolve(out,'robots.txt'),robotsTxt());
  await writeFile(resolve(out,'404.html'),notFoundShell(shell));
  const escape=value=>value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  for(const [path,meta] of Object.entries(routeMeta)){
    if(path==='/')continue;
    const url=canonicalUrl(path),title=escape(meta.title),description=escape(meta.description);
    let html=shell.replace(/<div id="root">[\s\S]*?<\/section><\/div>/,`<div id="root"><section class="initial-hero"><div><h1>${title}</h1><p>${description}</p><a href="/services/">Explore services</a><a href="tel:03016105452">Call 0301-6105452</a></div></section></div>`)
      .replace(/<title>[^<]*<\/title>/,`<title>${title}</title>`)
      .replace(/(<meta name="description" content=")[^"]*("\/?>)/,`$1${description}$2`)
      .replace(/(<link rel="canonical" href=")[^"]*("\/?>)/,`$1${url}$2`);
    for(const key of ['og:title','twitter:title'])html=html.replace(new RegExp(`(<meta (?:property|name)="${key}" content=")[^"]*("\\/?>)`),`$1${title}$2`);
    for(const key of ['og:description','twitter:description'])html=html.replace(new RegExp(`(<meta (?:property|name)="${key}" content=")[^"]*("\\/?>)`),`$1${description}$2`);
    html=html.replace(/(<meta property="og:url" content=")[^"]*("\/?>)/,`$1${url}$2`);
    const dir=resolve(out,path.slice(1,-1));await mkdir(dir,{recursive:true});await writeFile(resolve(dir,'index.html'),addNoScript(html,path));
  }
}};}
function previewNotFound(){
  let output;
  return {name:'preview-not-found',configResolved(config){output=resolve(config.root,config.build.outDir);},
    configurePreviewServer(server){server.middlewares.use(previewNotFoundMiddleware(output));}};
}
export default defineConfig({plugins:[react(),staticRouteMetadata(),previewNotFound()],server:{allowedHosts:['.e2b.app']},build:{target:'es2020',sourcemap:false,rolldownOptions:{output:{codeSplitting:{groups:[{name:'three-core',test:/node_modules[\\/]three[\\/]build/},{name:'three-extras',test:/node_modules[\\/]three[\\/]examples/}]}}}}});
