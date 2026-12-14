import { resolveImage, toDollars, toGB } from './client.js'
import { getRegionImage } from '../regionImages.js'

const FALLBACK_PHOTO = '/images/airport.jpg'

export function slugify(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
}

export function countryUrlSlug(name) {
  return `esims-in-${slugify(name)}`
}

export function mapCountry(c) {
  const code = c.code.toLowerCase()
  return {
    id: c.id,
    slug: countryUrlSlug(c.name),
    code: c.code,
    name: c.name,
    region: c.region,
    flag: `https://flagcdn.com/w160/${code}.png`,
    // Gallery images live in this app's own public/countries/ now (copied
    // over during the backend migration) - root-relative paths from the API
    // resolve same-origin automatically, no need to proxy through the old
    // Laravel origin or whitelist it in next.config.mjs's remotePatterns.
    image: c.gallery_images?.[0] || FALLBACK_PHOTO,
    gallery: c.gallery_images || [],
    startingPrice: `$${toDollars(c.starting_price_cents)}`,
    coverage: '4G/5G',
    networks: c.package_count,
    packages: (c.packages || []).map(mapPackage),
    seoTitle: c.seo_title || null,
    seoDescription: c.seo_description || null,
  }
}

export function mapPackage(p) {
  return {
    id: p.id,
    name: p.name,
    country: p.country_name,
    countryCode: p.country_code,
    region: p.region,
    type: p.type,
    data: toGB(p.data_mb),
    dataMb: p.data_mb,
    validity: `${p.validity_days} Day${p.validity_days > 1 ? 's' : ''}`,
    price: toDollars(p.retail_price_cents),
    priceValue: p.retail_price_cents / 100,
    network: p.has_5g ? '4G/5G' : '4G',
    fiveG: p.has_5g,
    hotspot: true,
    activation: 'Instant',
    popular: !!p.is_featured,
  }
}

export function buildRegions(regionsList, countries) {
  return (regionsList || []).map((r) => {
    const inRegion = countries.filter((c) => c.region === r.name)
    const prices = inRegion.map((c) => c.starting_price_cents).filter((n) => typeof n === 'number')
    const cheapest = prices.length ? Math.min(...prices) : null
    return {
      name: r.name,
      slug: r.slug,
      image: getRegionImage(r.name),
      countryCount: inRegion.length,
      countryLabel: `${inRegion.length} Countries`,
      startingPrice: cheapest !== null ? `$${toDollars(cheapest)}` : '—',
    }
  })
}

export function mapBlog(b) {
  return {
    slug: b.slug,
    title: b.title,
    category: b.category || 'Travel',
    excerpt: b.excerpt,
    date: b.published_at ? new Date(b.published_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '',
    image: resolveImage(b.featured_image_url) || FALLBACK_PHOTO,
    content: b.content ?? null,
    seoTitle: b.seo_title || null,
    seoDescription: b.seo_description || null,
  }
}
