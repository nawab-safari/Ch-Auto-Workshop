// Keep the initial 404 useful to crawlers and to visitors without JavaScript.
export function notFoundShell(shell) {
  return shell
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')
    .replace(/<div id="root">[\s\S]*?<\/section><\/div>/, '<div id="root"><main class="page-main"><section class="not-found inner-section"><span class="hud-label">404 / WRONG TURN</span><h1 id="page-heading" tabindex="-1">This page is<br/><em>off the road.</em></h1><p>The page you are looking for could not be found.</p><a class="ui-button ui-button--primary" href="/">Back to home ↗</a></section></main></div>')
    .replace(/<title>[^<]*<\/title>/, '<title>Page not found | CH Auto Workshop</title>')
    .replace(/(<meta name="description" content=")[^"]*("\/?>)/, '$1This page could not be found. Explore CH Auto Workshop services or contact the workshop.$2')
    .replace(/(<meta name="robots" content=")[^"]*("\/?>)/, '$1noindex,follow$2')
    .replace(/<link rel="canonical"[^>]*\/?>\s*/, '')
    .replace(/(<meta property="og:description" content=")[^"]*("\/?>)/, '$1This page could not be found. Explore CH Auto Workshop services or contact the workshop.$2')
    .replace(/(<meta name="twitter:description" content=")[^"]*("\/?>)/, '$1This page could not be found. Explore CH Auto Workshop services or contact the workshop.$2')
    .replace(/(<meta property="og:url" content=")[^"]*("\/?>)/, '$1$2')
    .replace(/(<meta property="og:title" content=")[^"]*("\/?>)/, '$1Page not found | CH Auto Workshop$2')
    .replace(/(<meta name="twitter:title" content=")[^"]*("\/?>)/, '$1Page not found | CH Auto Workshop$2');
}
