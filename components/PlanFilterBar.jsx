import { ChevronDown, SlidersHorizontal } from 'lucide-react'
import { PRICE_FILTERS, DATA_FILTERS, SORT_OPTIONS } from '../hooks/usePlanFilters.js'

function FilterSelect({ value, onChange, options, label }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        className="appearance-none rounded-full border border-border bg-white/5 py-2.5 pl-4 pr-9 text-sm font-medium text-text-main outline-none transition-colors duration-300 focus:border-purple-bright/60 focus:bg-white/[0.07]"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-bg-secondary text-text-main">
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-text-secondary"
      />
    </div>
  )
}

export default function PlanFilterBar({
  sort,
  setSort,
  priceFilter,
  setPriceFilter,
  dataFilter,
  setDataFilter,
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <span className="flex items-center gap-1.5 text-sm font-semibold text-text-secondary">
        <SlidersHorizontal size={14} /> Filter:
      </span>
      <FilterSelect value={priceFilter} onChange={setPriceFilter} options={PRICE_FILTERS} label="Filter by price" />
      <FilterSelect value={dataFilter} onChange={setDataFilter} options={DATA_FILTERS} label="Filter by data" />
      <FilterSelect value={sort} onChange={setSort} options={SORT_OPTIONS} label="Sort plans" />
    </div>
  )
}
