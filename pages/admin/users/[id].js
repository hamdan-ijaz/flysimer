import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import { AdminApi } from '../../../lib/api/resources.js'
import { toDollars } from '../../../lib/api/client.js'

export default function AdminUserDetail() {
  const router = useRouter()
  const { id } = router.query
  const [user, setUser] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    AdminApi.userGet(id)
      .then((res) => setUser(res.data))
      .catch((err) => setError(err.message))
  }, [id])

  return (
    <AdminLayout>
      <Link href="/admin/users" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-main">
        <ArrowLeft size={14} /> Back to Users
      </Link>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      {user && (
        <>
          <div className="card-base mt-4 p-6">
            <h1 className="text-xl font-bold text-text-main">{user.name}</h1>
            <p className="mt-1 text-sm text-text-secondary">{user.email}</p>
            <div className="mt-4 flex gap-2">
              <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs font-medium text-text-muted">
                {user.provider || 'email'}
              </span>
              {user.email_verified_at && (
                <span className="rounded-full bg-green-500/10 px-2.5 py-0.5 text-xs font-medium text-green-400">
                  Verified
                </span>
              )}
              {user.is_admin && (
                <span className="rounded-full bg-purple/10 px-2.5 py-0.5 text-xs font-medium text-purple-bright">
                  Admin
                </span>
              )}
            </div>
          </div>

          <h2 className="mt-6 text-lg font-semibold text-text-main">Orders</h2>
          <div className="card-base mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-text-muted">
                  <th className="px-4 py-3 font-medium">Order #</th>
                  <th className="px-4 py-3 font-medium">Package</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {user.orders.map((o) => (
                  <tr key={o.id} className="border-b border-border/50 last:border-0">
                    <td className="px-4 py-3">
                      <Link href={`/admin/orders/${o.id}`} className="text-text-main hover:text-purple-bright">
                        {o.order_number}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-text-secondary">{o.package?.name}</td>
                    <td className="px-4 py-3 text-text-secondary">${toDollars(o.retail_price_cents)}</td>
                    <td className="px-4 py-3 text-text-secondary">{o.payment_status}</td>
                    <td className="px-4 py-3 text-text-secondary">{new Date(o.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
                {user.orders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-text-muted">No orders yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AdminLayout>
  )
}
