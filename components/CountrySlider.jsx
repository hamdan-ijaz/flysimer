import { useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Swiper, SwiperSlide } from 'swiper/react'
import { FreeMode, Navigation } from 'swiper/modules'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { CountriesApi } from '../lib/api/resources.js'
import { mapCountry } from '../lib/api/mappers.js'
import useApiData from '../hooks/useApiData.js'
import { SkeletonBlock } from './Skeleton.jsx'
import 'swiper/css'
import 'swiper/css/free-mode'
import 'swiper/css/navigation'

export default function CountrySlider({ initialCountries = null }) {
  const { data, loading } = useApiData(() => CountriesApi.list(), [], { skip: !!initialCountries })
  const popularCountries = useMemo(() => {
    const all = initialCountries || (data?.data || []).map(mapCountry)
    return [...all].sort((a, b) => b.networks - a.networks).slice(0, 20)
  }, [initialCountries, data])

  return (
    <section className="section-pad bg-bg-primary">
      <div className="container-app">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="section-heading">Popular Countries</h2>
          <div className="hidden items-center gap-2 sm:flex">
            <button className="country-prev flex h-9 w-9 items-center justify-center rounded-full border border-border text-text-secondary transition-colors hover:border-purple-bright/60 hover:text-text-main">
              <ChevronLeft size={16} />
            </button>
            <button className="country-next flex h-9 w-9 items-center justify-center rounded-full border border-border text-text-secondary transition-colors hover:border-purple-bright/60 hover:text-text-main">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {loading && (
          <div className="flex gap-4 overflow-hidden">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex shrink-0 flex-col items-center gap-3 py-2">
                <SkeletonBlock className="h-16 w-16 rounded-full" />
                <SkeletonBlock className="h-3 w-12" />
              </div>
            ))}
          </div>
        )}

        {!loading && (
          <Swiper
            modules={[FreeMode, Navigation]}
            navigation={{ prevEl: '.country-prev', nextEl: '.country-next' }}
            freeMode
            slidesPerView={3.4}
            spaceBetween={16}
            breakpoints={{
              420: { slidesPerView: 4.4, spaceBetween: 16 },
              640: { slidesPerView: 6.2, spaceBetween: 18 },
              860: { slidesPerView: 8.2, spaceBetween: 20 },
              1080: { slidesPerView: 10.2, spaceBetween: 20 },
              1280: { slidesPerView: 12, spaceBetween: 22 },
            }}
          >
            {popularCountries.map((c) => (
              <SwiperSlide key={c.slug}>
                <Link
                  href={`/${c.slug}`}
                  className="group flex flex-col items-center gap-3 rounded-2xl py-2 text-center transition-colors duration-300"
                >
                  <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-border bg-card transition-all duration-300 group-hover:border-purple-bright/60 group-hover:shadow-glow-sm">
                    <Image src={c.flag} alt={c.name} width={64} height={64} unoptimized loading="lazy" className="h-full w-full object-cover" />
                  </span>
                  <span className="text-xs font-medium text-text-secondary transition-colors group-hover:text-text-main">
                    {c.name}
                  </span>
                </Link>
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>
    </section>
  )
}
