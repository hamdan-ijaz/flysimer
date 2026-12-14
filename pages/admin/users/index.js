import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Search } from 'lucide-react'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import { AdminApi } from '../../../lib/api/resources.js'

export default function AdminUsers() {
  const [page, setPage] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  const load = (q = '') => {
    AdminApi.usersList(q ? { q } : {})
      .then((res) => setPage(res.data))
      .catch((err) => setError(err.message))
  }

  useEffect(() => load(), [])

  const handleSearch = (e) => {
    e.preventDefault()
    load(search)
  }

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-text-main">Users</h1>
      <p className="mt-1 text-sm text-text-muted">Registered customers.</p>

      <form onSubmit={handleSearch} className="relative mt-5 max-w-sm">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or email"
          className="input-base !pl-9"
        />
      </form>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="card-base mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-text-muted">
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Provider</th>
              <th className="px-4 py-3 font-medium">Verified</th>
              <th className="px-4 py-3 font-medium">Admin</th>
              <th className="px-4 py-3 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody>
            {page?.data.map((u) => (
              <tr key={u.id} className="border-b border-border/50 last:border-0">
                <td className="px-4 py-3">
                  <Link href={`/admin/users/${u.id}`} className="text-text-main hover:text-purple-bright">
                    {u.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-text-secondary">{u.email}</td>
                <td className="px-4 py-3 text-text-secondary">{u.provider || 'email'}</td>
                <td className="px-4 py-3">{u.email_verified_at ? '✓' : '—'}</td>
                <td className="px-4 py-3">{u.is_admin ? '✓' : ''}</td>
                <td className="px-4 py-3 text-text-secondary">{new Date(u.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  )
}
