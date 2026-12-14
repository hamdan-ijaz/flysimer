import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import Image from 'next/image'
import { Search, Loader2 } from 'lucide-react'
import { CountriesApi } from '../lib/api/resources.js'
import { mapCountry } from '../lib/api/mappers.js'
import useApiData from '../hooks/useApiData.js'
import useDebounce from '../hooks/useDebounce.js'

export default function CountrySearchInput({
  placeholder = 'Where do you need internet?',
  className = '',
  inputClassName = '',
  initialCountries = null,
}) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const wrapperRef = useRef(null)
  const router = useRouter()

  // Pages that already fetched countries via getStaticProps pass them in
  // directly - avoids a redundant client-side fetch of the same list on
  // every page load.
  const { data, loading } = useApiData(() => CountriesApi.list(), [], { skip: !!initialCountries })
  const countries = useMemo(
    () => initialCountries || (data?.data || []).map(mapCountry),
    [initialCountries, data]
  )

  // Filtering is in-memory (no network call per keystroke), but debouncing
  // still avoids re-filtering/re-rendering the dropdown on every single
  // keystroke while the user is still typing.
  const debouncedQuery = useDebounce(query, 150)

  const results = useMemo(() => {
    if (!debouncedQuery.trim()) return []
    const q = debouncedQuery.toLowerCase()
    return countries.filter((c) => c.name.toLowerCase().includes(q)).slice(0, 8)
  }, [countries, debouncedQuery])

  useEffect(() => {
    const onClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const goToCountry = (country) => {
    setOpen(false)
    setQuery('')
    router.push(`/${country.slug}`)
  }

  const goToSearchPage = () => {
    setOpen(false)
    router.push(query ? `/countries?q=${encodeURIComponent(query)}` : '/countries')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (activeIndex >= 0 && results[activeIndex]) {
      goToCountry(results[activeIndex])
    } else {
      goToSearchPage()
    }
  }

  const handleKeyDown = (e) => {
    if (!open || results.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => (i + 1) % results.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => (i - 1 + results.length) % results.length)
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <form
        onSubmit={handleSubmit}
        className="flex w-full items-center gap-2 rounded-full border border-border bg-white/5 p-1.5 pl-5 backdrop-blur-sm"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setOpen(true)
            setActiveIndex(-1)
          }}
          onFocus={() => query && setOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`w-full bg-transparent text-sm text-text-main placeholder:text-text-muted outline-none ${inputClassName}`}
        />
        <button
          type="submit"
          aria-label="Search"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-white shadow-glow-sm"
        >
          <Search size={18} />
        </button>
      </form>

      {open && query.trim() && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 max-h-80 overflow-y-auto rounded-2xl border border-border bg-bg-secondary/95 p-2 shadow-soft backdrop-blur-lg">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-text-muted">
              <Loader2 size={15} className="animate-spin" /> Searching...
            </div>
          ) : results.length === 0 ? (
            <p className="px-4 py-4 text-sm text-text-muted">No countries match &ldquo;{query}&rdquo;.</p>
          ) : (
            results.map((c, i) => (
              <button
                key={c.slug}
                type="button"
                onMouseDown={() => goToCountry(c)}
                onMouseEnter={() => setActiveIndex(i)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-150 ${
                  activeIndex === i ? 'bg-white/10' : 'hover:bg-white/5'
                }`}
              >
                <Image src={c.flag} alt="" width={28} height={28} unoptimized className="h-7 w-7 shrink-0 rounded-full object-cover" />
                <span className="flex-1">
                  <span className="block text-sm font-medium text-text-main">{c.name}</span>
                  <span className="block text-xs text-text-muted">{c.region}</span>
                </span>
                <span className="text-xs font-semibold text-purple-bright">{c.startingPrice}</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  )
}
