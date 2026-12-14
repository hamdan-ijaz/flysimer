import { useMemo, useState } from 'react'

export const PRICE_FILTERS = [
  { value: 'all', label: 'All Prices' },
  { value: 'under5', label: 'Under $5' },
  { value: 'under10', label: 'Under $10' },
  { value: 'under20', label: 'Under $20' },
  { value: 'over20', label: '$20+' },
]

export const DATA_FILTERS = [
  { value: 'all', label: 'All Data' },
  { value: 'under100mb', label: 'Under 100 MB' },
  { value: 'under1gb', label: 'Under 1 GB' },
  { value: '1to5gb', label: '1–5 GB' },
  { value: 'over5gb', label: '5 GB+' },
]

export const SORT_OPTIONS = [
  { value: 'default', label: 'Recommended' },
  { value: 'priceAsc', label: 'Price: Low to High' },
  { value: 'priceDesc', label: 'Price: High to Low' },
]

function matchesPriceFilter(plan, priceFilter) {
  const price = plan.priceValue
  switch (priceFilter) {
    case 'under5':
      return price < 5
    case 'under10':
      return price < 10
    case 'under20':
      return price < 20
    case 'over20':
      return price >= 20
    default:
      return true
  }
}

function matchesDataFilter(plan, dataFilter) {
  const mb = plan.dataMb
  switch (dataFilter) {
    case 'under100mb':
      return mb < 100
    case 'under1gb':
      return mb < 1000
    case '1to5gb':
      return mb >= 1000 && mb <= 5000
    case 'over5gb':
      return mb > 5000
    default:
      return true
  }
}

export default function usePlanFilters(plans) {
  const [sort, setSort] = useState('default')
  const [priceFilter, setPriceFilter] = useState('all')
  const [dataFilter, setDataFilter] = useState('all')

  const filtered = useMemo(() => {
    let result = (plans || []).filter(
      (plan) => matchesPriceFilter(plan, priceFilter) && matchesDataFilter(plan, dataFilter)
    )

    if (sort === 'priceAsc') {
      result = [...result].sort((a, b) => a.priceValue - b.priceValue)
    } else if (sort === 'priceDesc') {
      result = [...result].sort((a, b) => b.priceValue - a.priceValue)
    }

    return result
  }, [plans, sort, priceFilter, dataFilter])

  const isFiltered = priceFilter !== 'all' || dataFilter !== 'all'

  return {
    filtered,
    isFiltered,
    sort,
    setSort,
    priceFilter,
    setPriceFilter,
    dataFilter,
    setDataFilter,
  }
}
