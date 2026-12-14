import { CountriesApi, RegionsApi, BlogApi } from '../lib/api/resources.js'
import { mapCountry } from '../lib/api/mappers.js'

const SITE_URL = 'https://flysimer.com'

const STATIC_ROUTES = [
  '/',
  '/plans',
  '/countries',
  '/regions',
  '/how-it-works',
  '/about',
  '/blog',
  '/contact',
  '/faq',
  '/refund-policy',
  '/terms-conditions',
  '/privacy-policy',
  '/cookies-policy',
]

function buildXml(urls) {
  const items = urls
    .map((u) => `  <url>\n    <loc>${SITE_URL}${u}</loc>\n  </url>`)
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>`
}

// Served as a real page (not a static /public file) so it always reflects
// the live country/region/blog list without a rebuild - same spirit as the
// old Laravel-generated sitemap this replaces.
export default function SitemapXml() {
  return null
}

export async function getServerSideProps({ res }) {
  const [countriesRes, regionsRes, blogRes] = await Promise.all([
    CountriesApi.list().catch(() => ({ data: [] })),
    RegionsApi.list().catch(() => ({ data: [] })),
    BlogApi.list().catch(() => ({ data: [] })),
  ])

  const urls = [
    ...STATIC_ROUTES,
    ...(countriesRes.data || []).map((c) => `/${mapCountry(c).slug}`),
    ...(regionsRes.data || []).map((r) => `/regions/${r.slug}`),
    ...(blogRes.data || []).map((p) => `/blog/${p.slug}`),
  ]

  res.setHeader('Content-Type', 'application/xml')
  // Served fresh per-request via SSR rather than ISR - sitemap correctness
  // matters more than shaving a network round trip, and crawlers hit this
  // rarely enough that it's not worth the staleness risk.
  res.write(buildXml(urls))
  res.end()

  return { props: {} }
}
