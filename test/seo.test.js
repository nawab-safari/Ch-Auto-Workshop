import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {sitemapXml,robotsTxt,applyHomeSeo,businessSchema,noScriptContent} from '../scripts/seo.mjs';
import {routeMeta,canonicalUrl} from '../src/routes.js';
import {business} from '../src/site.config.js';
import {services,serviceSlug} from '../src/data/services.js';

test('sitemap lists every canonical public route exactly once, with no fragments or duplicates',async()=>{
  const sitemap=sitemapXml(),urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match=>match[1]);
  assert.deepEqual(urls,Object.keys(routeMeta).map(canonicalUrl));
  assert.equal(new Set(urls).size,urls.length);
  assert.ok(urls.every(url=>!url.includes('#')&&!url.includes('?')));
  assert.equal(await readFile(new URL('../public/sitemap.xml',import.meta.url),'utf8'),sitemap);
});
test('robots allows crawling and points to the configured sitemap',async()=>{
  assert.match(robotsTxt(),/^User-agent: \*\nAllow: \/\n/);
  assert.ok(robotsTxt().includes(`Sitemap: ${business.origin}/sitemap.xml`));
  assert.equal(await readFile(new URL('../public/robots.txt',import.meta.url),'utf8'),robotsTxt());
});
test('initial metadata and structured data use the configured business and homepage',async()=>{
  const source=await readFile(new URL('../index.html',import.meta.url),'utf8');
  const html=applyHomeSeo(source);
  const json=html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1];
  assert.deepEqual(JSON.parse(json),businessSchema());
  assert.equal(JSON.parse(json).url,canonicalUrl('/'));
  assert.ok(html.includes(`<meta name="description" content="${routeMeta['/'].description}"`));
  assert.ok(html.includes(`<link rel="canonical" href="${canonicalUrl('/')}"`));
});
test('no-JavaScript navigation exposes all pages and actual service copy',()=>{
  for(const path of Object.keys(routeMeta))assert.ok(noScriptContent('/').includes(`href="${path}"`));
  for(const [name] of services)assert.ok(noScriptContent('/services/').includes(`id="${serviceSlug(name)}"`));
});
