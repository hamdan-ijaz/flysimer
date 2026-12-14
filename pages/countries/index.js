import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import Seo from '../../components/Seo.jsx'
import { Search, ChevronDown } from 'lucide-react'
import PageHeader from '../../components/PageHeader.jsx'
import Breadcrumb from '../../components/Breadcrumb.jsx'
import CountryCard from '../../components/CountryCard.jsx'
import { CountriesApi } from '../../lib/api/resources.js'
import { mapCountry } from '../../lib/api/mappers.js'
import { sanitizeProps } from '../../lib/sanitizeProps.js'
import useDebounce from '../../hooks/useDebounce.js'

export default function Countries({ countries }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [regionFilter, setRegionFilter] = useState('All Regions')
  const debouncedQuery = useDebounce(query, 200)

  // router.query isn't populated on the very first client render until the
  // router is "ready" - sync once it is, so a shared link with ?q= still
  // pre-fills the search box.
  useEffect(() => {
    if (router.isReady && typeof router.query.q === 'string') {
      setQuery(router.query.q)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady])

  const regionOptions = useMemo(
    () => ['All Regions', ...new Set(countries.map((c) => c.region).filter(Boolean))],
    [countries]
  )

  const filtered = useMemo(() => {
    let list = countries
    if (regionFilter !== 'All Regions') list = list.filter((c) => c.region === regionFilter)
    if (debouncedQuery.trim()) list = list.filter((c) => c.name.toLowerCase().includes(debouncedQuery.toLowerCase()))
    return list
  }, [countries, debouncedQuery, regionFilter])

  return (
    <>
      <Seo title="eSIM by Country" description="Explore eSIM data plans for 200+ countries. Find the perfect plan for your next destination." path="/countries" />
      <Breadcrumb items={[{ label: 'Countries' }]} />
      <PageHeader
        eyebrow="200+ Countries"
        title="Explore eSIMs by Country"
        description="Find the perfect data plan for your next destination. Instant activation, transparent pricing, no roaming surprises."
      />

      <section className="section-pad">
        <div className="container-app">
          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center">
            <div className="flex flex-1 items-center gap-2 rounded-full border border-border bg-white/5 p-1.5 pl-5">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for a country..."
                className="w-full bg-transparent text-sm text-text-main placeholder:text-text-muted outline-none"
              />
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-white">
                <Search size={15} />
              </span>
            </div>
            <div className="relative md:w-56">
              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="w-full appearance-none rounded-full border border-border bg-white/5 px-5 py-3.5 pr-10 text-sm font-medium text-text-main outline-none transition-colors focus:border-purple-bright/60"
              >
                {regionOptions.map((o) => (
                  <option key={o} value={o} className="bg-bg-secondary text-text-main">
                    {o}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-text-secondary"
              />
            </div>
          </div>

          <p className="mb-6 text-sm text-text-muted">{filtered.length} countries available</p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((country) => (
              <CountryCard key={country.slug} country={country} />
            ))}
          </div>
          {filtered.length === 0 && (
            <p className="py-16 text-center text-sm text-text-muted">No countries found for &ldquo;{query}&rdquo;.</p>
          )}
        </div>
      </section>
    </>
  )
}

export async function getStaticProps() {
  const res = await CountriesApi.list().catch(() => ({ data: [] }))
  const countries = (res.data || []).map(mapCountry)

  return {
    props: sanitizeProps({ countries }),
    revalidate: 300,
  }
}
