import { useState } from 'react'
import Image from 'next/image'
import Seo from '../../components/Seo.jsx'
import { Globe2 } from 'lucide-react'
import PlanCard from '../../components/PlanCard.jsx'
import PlanFilterBar from '../../components/PlanFilterBar.jsx'
import CountryCard from '../../components/CountryCard.jsx'
import Breadcrumb from '../../components/Breadcrumb.jsx'
import { RegionsApi, CountriesApi } from '../../lib/api/resources.js'
import { mapPackage, mapCountry, buildRegions } from '../../lib/api/mappers.js'
import { sanitizeProps } from '../../lib/sanitizeProps.js'
import usePlanFilters from '../../hooks/usePlanFilters.js'

export default function RegionDetails({ region, displayPlans, regionCountries, hasError }) {
  const { filtered, sort, setSort, priceFilter, setPriceFilter, dataFilter, setDataFilter } =
    usePlanFilters(displayPlans)

  return (
    <>
      <Seo
        title={`${region.name} eSIM Data Plans`}
        description={`Regional eSIM covering ${region.countryLabel} in ${region.name}. Starting from ${region.startingPrice}. Instant activation, no roaming fees.`}
        path={`/regions/${region.slug}`}
        image={region.image}
      />
      <Breadcrumb items={[{ label: 'Regions', to: '/regions' }, { label: region.name }]} />
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0">
          <Image src={region.image} alt={region.name} fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-bg-primary/80 to-bg-primary/40" />
        </div>
        <div className="container-app relative flex min-h-[320px] flex-col justify-end py-14 md:min-h-[380px]">
          <p className="eyebrow flex items-center gap-2"><Globe2 size={14} /> Regional eSIM</p>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-white md:text-5xl">{region.name} eSIM</h1>
          <p className="mt-3 text-white/85">{region.countryLabel} · Starting from {region.startingPrice}</p>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-app">
          <h2 className="section-heading mb-8">Plans for {region.name}</h2>
          {hasError || displayPlans.length === 0 ? (
            <p className="text-sm text-text-muted">No regional plans available for {region.name} right now.</p>
          ) : (
            <>
              <PlanFilterBar
                sort={sort}
                setSort={setSort}
                priceFilter={priceFilter}
                setPriceFilter={setPriceFilter}
                dataFilter={dataFilter}
                setDataFilter={setDataFilter}
              />
              {filtered.length === 0 ? (
                <p className="text-sm text-text-muted">No plans match your filters. Try a wider range.</p>
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.map((plan) => (
                    <PlanCard key={plan.id} plan={plan} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {regionCountries.length > 0 && (
        <section className="section-pad bg-bg-secondary">
          <div className="container-app">
            <h2 className="section-heading mb-8">Countries in {region.name}</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {regionCountries.map((country) => (
                <CountryCard key={country.slug} country={country} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}

export async function getStaticPaths() {
  const res = await RegionsApi.list().catch(() => ({ data: [] }))
  const paths = (res.data || []).map((r) => ({ params: { slug: r.slug } }))
  return { paths, fallback: 'blocking' }
}

export async function getStaticProps({ params }) {
  const [regionsRes, countriesRes, packagesRes] = await Promise.all([
    RegionsApi.list().catch(() => ({ data: [] })),
    CountriesApi.list().catch(() => ({ data: [] })),
    RegionsApi.packages(params.slug).catch(() => null),
  ])

  const regions = buildRegions(regionsRes.data || [], countriesRes.data || [])
  const region = regions.find((r) => r.slug === params.slug)

  if (!region) {
    return { notFound: true, revalidate: 300 }
  }

  const allCountries = (countriesRes.data || []).map(mapCountry)
  const regionCountries = allCountries.filter((c) => c.region === region.name)
  const displayPlans = packagesRes ? (packagesRes.data || []).map(mapPackage) : []

  return {
    props: sanitizeProps({
      region,
      displayPlans,
      regionCountries,
      hasError: !packagesRes,
    }),
    revalidate: 300,
  }
}
