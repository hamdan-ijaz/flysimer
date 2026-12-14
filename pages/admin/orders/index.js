import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Search } from 'lucide-react'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import { AdminApi } from '../../../lib/api/resources.js'
import { toDollars } from '../../../lib/api/client.js'

const STATUS_STYLE = {
  paid: 'bg-green-500/10 text-green-400',
  pending: 'bg-white/5 text-text-muted',
  failed: 'bg-red-500/10 text-red-400',
  refunded: 'bg-yellow-500/10 text-yellow-400',
  success: 'bg-green-500/10 text-green-400',
}

export default function AdminOrders() {
  const [page, setPage] = useState(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')

  const load = (q = '') => {
    AdminApi.ordersList(q ? { q } : {})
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
      <h1 className="text-2xl font-bold text-text-main">Orders</h1>
      <p className="mt-1 text-sm text-text-muted">All checkout orders.</p>

      <form onSubmit={handleSearch} className="relative mt-5 max-w-sm">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order # or email"
          className="input-base !pl-9"
        />
      </form>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="card-base mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-text-muted">
              <th className="px-4 py-3 font-medium">Order #</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Payment</th>
              <th className="px-4 py-3 font-medium">Provisioning</th>
              <th className="px-4 py-3 font-medium">Date</th>
            </tr>
          </thead>
          <tbody>
            {page?.data.map((order) => (
              <tr key={order.id} className="border-b border-border/50 last:border-0">
                <td className="px-4 py-3">
                  <Link href={`/admin/orders/${order.id}`} className="font-medium text-text-main hover:text-purple-bright">
                    {order.order_number}
                  </Link>
                </td>
                <td className="px-4 py-3 text-text-secondary">{order.customer_email}</td>
                <td className="px-4 py-3 text-text-secondary">${toDollars(order.retail_price_cents)}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[order.payment_status] ?? ''}`}>
                    {order.payment_status}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[order.provisioning_status] ?? ''}`}>
                    {order.provisioning_status}
                  </span>
                </td>
                <td className="px-4 py-3 text-text-secondary">
                  {new Date(order.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
            {page && page.data.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-text-muted">
                  No orders found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  )
}
