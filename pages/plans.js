import { useMemo, useState } from 'react'
import Seo from '../components/Seo.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Breadcrumb from '../components/Breadcrumb.jsx'
import PlanCard from '../components/PlanCard.jsx'
import { PlansApi } from '../lib/api/resources.js'
import { mapPackage } from '../lib/api/mappers.js'
import { sanitizeProps } from '../lib/sanitizeProps.js'

const tabs = [
  { key: 'popular', label: 'Popular' },
  { key: 'regional', label: 'Regional' },
  { key: 'global', label: 'Global' },
  { key: 'unlimited', label: 'Unlimited' },
]

const priceSorts = ['Default', 'Price: Low to High', 'Price: High to Low']

export default function Plans({ plansByTab }) {
  const [tab, setTab] = useState('popular')
  const [sort, setSort] = useState(priceSorts[0])

  const plans = useMemo(() => {
    let list = plansByTab[tab] || []
    if (sort === 'Price: Low to High') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'Price: High to Low') list = [...list].sort((a, b) => b.price - a.price)
    return list
  }, [plansByTab, tab, sort])

  return (
    <>
      <Seo title="eSIM Plans" description="Browse all flysimer eSIM data plans by country and region. Instant activation, transparent pricing, no roaming fees." path="/plans" />
      <Breadcrumb items={[{ label: 'eSIM Plans' }]} />
      <PageHeader
        eyebrow="eSIM Marketplace"
        title="Popular eSIM Plans"
        description="Browse instant-activation eSIM data plans for 200+ countries, powered by real live inventory."
      />

      <section className="section-pad">
        <div className="container-app">
          <div className="mb-10 card-base flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between md:p-6">
            <div className="flex flex-wrap gap-2">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-300 ${
                    tab === t.key
                      ? 'border-transparent bg-brand-gradient text-white'
                      : 'border-border text-text-secondary hover:border-purple-bright/60 hover:text-text-main'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <label className="flex flex-col gap-1.5 text-left">
              <span className="text-[11px] font-medium text-text-muted">Sort</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="rounded-full border border-border bg-white/5 px-3.5 py-2 text-xs font-medium text-text-main outline-none transition-colors focus:border-purple-bright/60"
              >
                {priceSorts.map((o) => (
                  <option key={o} value={o} className="bg-bg-secondary text-text-main">
                    {o}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <p className="mb-6 text-sm text-text-muted">{plans.length} plans found</p>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {plans.map((plan) => (
              <PlanCard key={plan.id} plan={plan} />
            ))}
          </div>
          {plans.length === 0 && (
            <p className="py-16 text-center text-sm text-text-muted">No plans in this category right now.</p>
          )}
        </div>
      </section>
    </>
  )
}

export async function getStaticProps() {
  const tabKeys = tabs.map((t) => t.key)
  const results = await Promise.all(
    tabKeys.map((key) => PlansApi.homepageTabs(key).catch(() => ({ data: [] })))
  )

  const plansByTab = {}
  tabKeys.forEach((key, i) => {
    plansByTab[key] = (results[i].data || []).map(mapPackage)
  })

  return {
    props: sanitizeProps({ plansByTab }),
    revalidate: 300,
  }
}
