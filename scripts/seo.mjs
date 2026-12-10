import {business} from '../src/site.config.js';
import {routeMeta,canonicalUrl} from '../src/routes.js';
import {services,serviceSlug} from '../src/data/services.js';

const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');

// The route registry is the source of truth. Fragment links are sections, not separate pages.
export function sitemapXml(){
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(routeMeta).map(path=>`  <url>\n    <loc>${escape(canonicalUrl(path))}</loc>\n  </url>`).join('\n')}\n</urlset>\n`;
}
export function robotsTxt(){return `User-agent: *\nAllow: /\nSitemap: ${business.origin}/sitemap.xml\n`;}

export function businessSchema(){
  return {'@context':'https://schema.org','@type':'AutoRepair','@id':`${business.origin}/#business`,name:business.name,url:`${business.origin}/`,telephone:business.phoneInternational,image:`${business.origin}/ch-auto-social.png`,address:{'@type':'PostalAddress',...(business.address?{streetAddress:business.address}:{}),addressLocality:'Sahiwal',addressCountry:'PK'}};
}

// Real navigation and service information remain available if JavaScript is disabled.
export function noScriptContent(path){
  const links=Object.entries(routeMeta).map(([href,meta])=>`<a href="${href}">${escape(meta.title)}</a>`).join(' · ');
  const serviceList=path==='/services/'?`<h2>Workshop services</h2><ul>${services.map(([name,description])=>`<li id="${serviceSlug(name)}"><strong>${escape(name)}</strong>: ${escape(description)}</li>`).join('')}</ul>`:'';
  return `<noscript><section class="initial-hero"><div><h2>Explore CH Auto Workshop</h2><nav aria-label="Site pages">${links}</nav>${serviceList}<p>Call <a href="${business.phoneHref}">${business.phoneDisplay}</a> to discuss your vehicle.</p></div></section></noscript>`;
}

export function applyHomeSeo(shell){
  const meta=routeMeta['/'];
  const json=JSON.stringify(businessSchema()).replaceAll('<','\\u003c');
  return shell
    .replace(/<title>[^<]*<\/title>/,`<title>${escape(meta.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*("\/?>)/,`$1${escape(meta.description)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*("\/?>)/,`$1${escape(meta.description)}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*("\/?>)/,`$1${escape(meta.description)}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*("\/?>)/,`$1${canonicalUrl('/')}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*("\/?>)/,`$1${canonicalUrl('/')}$2`)
    .replace(/(<meta (?:property="og:image"|name="twitter:image") content=")[^"]*("\/?>)/g,`$1${business.origin}/ch-auto-social.png$2`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/,`<script type="application/ld+json">${json}</script>`);
}
