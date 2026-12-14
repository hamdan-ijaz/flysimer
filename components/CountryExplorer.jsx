import { useMemo, useState } from 'react'
import Link from 'next/link'
import { Search, ArrowRight } from 'lucide-react'
import { CountriesApi } from '../lib/api/resources.js'
import { mapCountry } from '../lib/api/mappers.js'
import useApiData from '../hooks/useApiData.js'
import useDebounce from '../hooks/useDebounce.js'
import CountryCard from './CountryCard.jsx'
import { CardGridSkeleton } from './Skeleton.jsx'

const DISPLAY_LIMIT = 20

export default function CountryExplorer({ initialCountries = null }) {
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 200)
  const { data, loading } = useApiData(() => CountriesApi.list(), [], { skip: !!initialCountries })

  const allCountries = useMemo(
    () => initialCountries || (data?.data || []).map(mapCountry),
    [initialCountries, data]
  )

  const filtered = useMemo(() => {
    if (!debouncedQuery.trim()) return allCountries.slice(0, DISPLAY_LIMIT)
    return allCountries.filter((c) => c.name.toLowerCase().includes(debouncedQuery.toLowerCase())).slice(0, DISPLAY_LIMIT)
  }, [allCountries, debouncedQuery])

  return (
    <section className="section-pad bg-bg-secondary">
      <div className="container-app">
        <div className="mb-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow mb-3">Browse By Destination</p>
            <h2 className="section-heading">Explore eSIMs by Country</h2>
          </div>
          <div className="flex w-full items-center gap-2 rounded-full border border-border bg-white/5 p-1.5 pl-5 md:w-80">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a country..."
              className="w-full bg-transparent text-sm text-text-main placeholder:text-text-muted outline-none"
            />
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-white">
              <Search size={15} />
            </span>
          </div>
        </div>

        {loading ? (
          <CardGridSkeleton count={DISPLAY_LIMIT} />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filtered.map((country) => (
                <CountryCard key={country.slug} country={country} />
              ))}
            </div>
            {filtered.length === 0 && (
              <p className="mt-8 text-center text-sm text-text-muted">No countries match your search.</p>
            )}
            <div className="mt-10 flex justify-center">
              <Link href="/countries" className="btn-secondary">
                Explore All Countries <ArrowRight size={15} />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  )
}
