import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Pencil } from 'lucide-react'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import { AdminApi } from '../../../lib/api/resources.js'

export default function AdminCountries() {
  const [countries, setCountries] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    AdminApi.countriesList()
      .then((res) => setCountries(res.data))
      .catch((err) => setError(err.message))
  }, [])

  return (
    <AdminLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-main">Countries</h1>
          <p className="mt-1 text-sm text-text-muted">
            Package count and starting price sync automatically from TripoSim.
          </p>
        </div>
        <Link href="/admin/countries/new" className="btn-primary">
          <Plus size={16} /> New Country
        </Link>
      </div>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="card-base mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-text-muted">
              <th className="px-4 py-3 font-medium">Code</th>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Region</th>
              <th className="px-4 py-3 font-medium">Packages</th>
              <th className="px-4 py-3 font-medium">Starting Price</th>
              <th className="px-4 py-3 font-medium">Active</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {countries?.map((c) => (
              <tr key={c.id} className="border-b border-border/50 last:border-0">
                <td className="px-4 py-3 font-medium text-text-main">{c.code}</td>
                <td className="px-4 py-3 text-text-secondary">{c.name}</td>
                <td className="px-4 py-3 text-text-secondary">{c.region || '—'}</td>
                <td className="px-4 py-3 text-text-secondary">{c.package_count}</td>
                <td className="px-4 py-3 text-text-secondary">
                  {c.starting_price_cents != null ? `$${(c.starting_price_cents / 100).toFixed(2)}` : '—'}
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${c.is_active ? 'bg-green-500/10 text-green-400' : 'bg-white/5 text-text-muted'}`}>
                    {c.is_active ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/admin/countries/${c.id}`} className="rounded-lg p-2 text-text-secondary hover:bg-white/5 hover:text-text-main">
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
