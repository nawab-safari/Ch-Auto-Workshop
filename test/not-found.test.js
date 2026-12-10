import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {notFoundShell} from '../scripts/not-found-shell.mjs';

test('the built 404 shell has a meaningful body and is noindex without JavaScript',async()=>{
  const shell=notFoundShell(await readFile(new URL('../index.html',import.meta.url),'utf8'));
  assert.match(shell,/<title>Page not found \| CH Auto Workshop<\/title>/);
  assert.match(shell,/<meta name="robots" content="noindex,follow"/);
  assert.match(shell,/This page is<br\/>/);
  assert.match(shell,/href="\/">Back to home/);
  assert.doesNotMatch(shell,/<link rel="canonical"/);
  assert.match(shell,/type="module"/);
});

test('Vercel preserves both route variants and leaves unknown URLs to its native 404',async()=>{
  const config=JSON.parse(await readFile(new URL('../vercel.json',import.meta.url),'utf8'));
  for(const route of ['services','about','workshop','contact']){
    for(const source of [`/${route}`,`/${route}/`])assert.ok(config.rewrites.some(rule=>rule.source===source&&rule.destination===`/${route}/index.html`),source);
  }
  assert.equal(config.rewrites.length,8);
  assert.ok(config.headers.some(rule=>rule.headers.some(header=>header.key==='X-Content-Type-Options')));
});

test('production preview returns 404 for unknown paths and leaves known routes/assets alone',async()=>{
  const {mkdtemp,writeFile,rm}=await import('node:fs/promises');
  const {tmpdir}=await import('node:os');
  const {join}=await import('node:path');
  const {previewNotFoundMiddleware}=await import('../scripts/preview-not-found.mjs');
  const dir=await mkdtemp(join(tmpdir(),'ch-404-'));
  try{
    await writeFile(join(dir,'404.html'),'<title>404</title>');
    await writeFile(join(dir,'robots.txt'),'User-agent: *');
    const middleware=previewNotFoundMiddleware(dir);
    const request=(url,accept='text/html',method='GET')=>{let passed=false;const res={statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v;},end(body){this.body=body;}};middleware({method,url,headers:{accept}},res,()=>{passed=true;});return {passed,...res};};
    assert.equal(request('/services').passed,true);
    assert.equal(request('/services/').passed,true);
    assert.equal(request('/robots.txt','*/*').passed,true);
    const missing=request('/not-here');assert.equal(missing.statusCode,404);assert.match(String(missing.body),/<title>404<\/title>/);
    assert.equal(request('/not-here','text/html','HEAD').body,'');
    assert.equal(request('/missing.js','*/*').statusCode,404);
  }finally{await rm(dir,{recursive:true,force:true});}
});
