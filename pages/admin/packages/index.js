import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Pencil } from 'lucide-react'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import { AdminApi } from '../../../lib/api/resources.js'

export default function AdminPackages() {
  const [packages, setPackages] = useState(null)
  const [type, setType] = useState('')
  const [error, setError] = useState('')

  const load = (t = '') => {
    AdminApi.packagesList(t ? { type: t } : {})
      .then((res) => setPackages(res.data))
      .catch((err) => setError(err.message))
  }

  useEffect(() => load(), [])

  const handleFilter = (t) => {
    setType(t)
    load(t)
  }

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-text-main">Packages</h1>
      <p className="mt-1 text-sm text-text-muted">
        Synced from TripoSim - only price, Paddle price ID, active, and featured are hand-editable.
      </p>

      <div className="mt-5 flex gap-2">
        {[['', 'All'], ['local', 'Local'], ['regional', 'Regional'], ['global', 'Global']].map(([value, label]) => (
          <button
            key={value}
            onClick={() => handleFilter(value)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
              type === value ? 'bg-brand-gradient text-white' : 'bg-white/5 text-text-secondary hover:text-text-main'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="card-base mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-text-muted">
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Country</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Data / Validity</th>
              <th className="px-4 py-3 font-medium">Retail Price</th>
              <th className="px-4 py-3 font-medium">Featured</th>
              <th className="px-4 py-3 font-medium">Active</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {packages?.map((p) => (
              <tr key={p.id} className="border-b border-border/50 last:border-0">
                <td className="px-4 py-3 text-text-main">{p.name}</td>
                <td className="px-4 py-3 text-text-secondary">{p.country_code || '—'}</td>
                <td className="px-4 py-3 text-text-secondary">{p.type}</td>
                <td className="px-4 py-3 text-text-secondary">{p.data_mb}MB / {p.validity_days}d</td>
                <td className="px-4 py-3 text-text-secondary">${(p.retail_price_cents / 100).toFixed(2)}</td>
                <td className="px-4 py-3">{p.is_featured ? '✓' : ''}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${p.is_active ? 'bg-green-500/10 text-green-400' : 'bg-white/5 text-text-muted'}`}>
                    {p.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/packages/${p.id}`} className="rounded-lg p-2 text-text-secondary hover:bg-white/5 hover:text-text-main">
                    <Pencil size={15} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  )
}
