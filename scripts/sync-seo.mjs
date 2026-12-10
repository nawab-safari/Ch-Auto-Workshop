import {readFile,writeFile} from 'node:fs/promises';
import {sitemapXml,robotsTxt,applyHomeSeo} from './seo.mjs';

await writeFile(new URL('../public/sitemap.xml',import.meta.url),sitemapXml());
await writeFile(new URL('../public/robots.txt',import.meta.url),robotsTxt());
const index=new URL('../index.html',import.meta.url);
await writeFile(index,applyHomeSeo(await readFile(index,'utf8')));
console.log('Updated sitemap.xml, robots.txt and homepage SEO from the route and business configuration.');
