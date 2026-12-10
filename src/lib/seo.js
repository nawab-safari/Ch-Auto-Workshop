// Keep the canonical origin aligned with the production domain. If the site moves
// off Vercel, update this value before deploying the new domain.
export const origin = 'https://ch-autoworkshop.vercel.app'

export const metadata = {
  home: {
    path: '/',
    title: 'CH Auto Workshop | Precision Automotive Care in Sahiwal',
    description: 'Explore diagnostic-first automotive care at Chaudhry Auto Workshop in Sahiwal, Pakistan, including engine diagnostics, brake service and maintenance.',
  },
  services: {
    path: '/services/',
    title: 'Car Repair & Maintenance Services | CH Auto Workshop, Sahiwal',
    description: 'Explore automotive diagnostics, maintenance and repair services at CH Auto Workshop in Sahiwal. Learn what we inspect before recommending work.',
  },
  about: {
    path: '/about/',
    title: 'About Chaudhry Auto Workshop | Sahiwal',
    description: 'Learn about Chaudhry Auto Workshop in Sahiwal and our inspection-first approach to clear explanations, safety and practical car repairs.',
  },
  workshop: {
    path: '/workshop/',
    title: 'Inside the Workshop | CH Auto Workshop, Sahiwal',
    description: 'See what to expect during inspection, repair and handover, browse the workshop field guide and prepare for a visit to CH Auto Workshop.',
  },
  contact: {
    path: '/contact/',
    title: 'Contact & Service Enquiries | CH Auto Workshop, Sahiwal',
    description: 'Call 0301-6105452 or prepare a WhatsApp service enquiry for Chaudhry Auto Workshop in Sahiwal. Confirm availability before visiting.',
  },
  missing: {
    path: null,
    title: 'Page not found | CH Auto Workshop',
    description: 'This page could not be found. Return to the workshop homepage or browse the service directory.',
  },
}

export const canonical = (page) => {
  const route = metadata[page]
  return route?.path ? `${origin}${route.path}` : null
}

const businessId = `${origin}/#workshop`
const websiteId = `${origin}/#website`

export function structuredData(page) {
  const route = metadata[page] || metadata.missing
  const nodes = [
    {
      '@type': 'AutoRepair',
      '@id': businessId,
      name: 'Chaudhry Auto Workshop',
      alternateName: 'CH Auto Workshop',
      url: origin,
      telephone: '+923016105452',
      logo: `${origin}/images/workshop-emblem.webp`,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Sahiwal',
        addressCountry: 'PK',
      },
    },
    {
      '@type': 'WebSite',
      '@id': websiteId,
      url: `${origin}/`,
      name: 'CH Auto Workshop',
      publisher: { '@id': businessId },
      inLanguage: 'en-PK',
    },
  ]

  if (route.path) {
    nodes.push({
      '@type': 'WebPage',
      '@id': `${origin}${route.path}#webpage`,
      url: `${origin}${route.path}`,
      name: route.title,
      description: route.description,
      isPartOf: { '@id': websiteId },
      about: { '@id': businessId },
      inLanguage: 'en-PK',
    })
    if (page !== 'home') {
      const labels = { services: 'Services', about: 'About', workshop: 'Workshop', contact: 'Contact' }
      nodes.push({
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: labels[page], item: `${origin}${route.path}` },
        ],
      })
    }
  }

  return { '@context': 'https://schema.org', '@graph': nodes }
}

export function updateMetadata(page) {
  const route = metadata[page] || metadata.missing
  document.title = route.title

  const set = (selector, value) => {
    const element = document.querySelector(selector)
    if (element && value != null) element.setAttribute('content', value)
  }
  set('meta[name="description"]', route.description)
  set('meta[property="og:title"]', route.title)
  set('meta[property="og:description"]', route.description)
  set('meta[property="og:url"]', canonical(page) || `${origin}${location.pathname}`)
  set('meta[name="twitter:title"]', route.title)
  set('meta[name="twitter:description"]', route.description)
  set('meta[name="robots"]', route.path ? 'index,follow' : 'noindex,follow')
  set('meta[name="googlebot"]', route.path ? 'index,follow,max-image-preview:large' : 'noindex,follow')

  const canonicalLink = document.querySelector('link[rel="canonical"]')
  if (canonicalLink) {
    if (route.path) canonicalLink.setAttribute('href', canonical(page))
    else canonicalLink.remove()
  }

  const schema = document.querySelector('script[type="application/ld+json"]')
  if (schema) schema.textContent = JSON.stringify(structuredData(page))
}
