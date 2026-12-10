import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { metadata, origin, structuredData } from '../src/lib/seo.js'

const source = await readFile('dist/index.html', 'utf8')
const escapeHtml = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const escapeXml = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;')
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function setMeta(html, attribute, key, value) {
  const pattern = new RegExp(`(<meta\\s+${attribute}="${escapeRegex(key)}"\\s+content=")[^"]*(")`)
  return html.replace(pattern, `$1${escapeHtml(value)}$2`)
}

for (const [page, route] of Object.entries(metadata)) {
  let html = source.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(route.title)}</title>`)
  html = setMeta(html, 'name', 'description', route.description)
  html = setMeta(html, 'property', 'og:title', route.title)
  html = setMeta(html, 'property', 'og:description', route.description)
  html = setMeta(html, 'property', 'og:url', route.path ? `${origin}${route.path}` : `${origin}/404.html`)
  html = setMeta(html, 'name', 'twitter:title', route.title)
  html = setMeta(html, 'name', 'twitter:description', route.description)
  html = setMeta(html, 'name', 'robots', route.path ? 'index,follow' : 'noindex,follow')
  html = setMeta(html, 'name', 'googlebot', route.path ? 'index,follow,max-image-preview:large' : 'noindex,follow')

  if (route.path) {
    const canonical = `${origin}${route.path}`
    html = html.replace(/<link rel="canonical" href="[^"]*"\s*\/?\s*>/, `<link rel="canonical" href="${canonical}" />`)
  } else {
    html = html.replace(/\s*<link rel="canonical" href="[^"]*"\s*\/?\s*>/, '')
  }
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">${JSON.stringify(structuredData(page))}</script>`,
  )

  const folder = ['home', 'missing'].includes(page) ? 'dist' : `dist/${page}`
  await mkdir(folder, { recursive: true })
  await writeFile(`${folder}/${page === 'missing' ? '404' : 'index'}.html`, html)
}

const urls = Object.values(metadata).filter((route) => route.path)
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map((route) => `  <url><loc>${escapeXml(`${origin}${route.path}`)}</loc></url>`),
  '</urlset>',
  '',
].join('\n')
await writeFile('dist/sitemap.xml', sitemap)
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`)

console.log(`Wrote ${urls.length} route-specific pages, sitemap.xml, robots.txt and the noindex 404 document.`)
