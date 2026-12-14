import { useEffect, useState } from 'react'
import { ShoppingBag, Clock, AlertTriangle, DollarSign, Newspaper, Users, MailWarning } from 'lucide-react'
import AdminLayout from '../../components/admin/AdminLayout.jsx'
import { AdminApi } from '../../lib/api/resources.js'
import { toDollars } from '../../lib/api/client.js'

const CARDS = [
  { key: 'orders_total', label: 'Total Orders', icon: ShoppingBag },
  { key: 'orders_pending', label: 'Pending Orders', icon: Clock },
  { key: 'orders_failed', label: 'Failed Orders', icon: AlertTriangle },
  { key: 'revenue_cents', label: 'Revenue', icon: DollarSign, money: true },
  { key: 'blog_posts', label: 'Blog Posts', icon: Newspaper },
  { key: 'users', label: 'Users', icon: Users },
  { key: 'unread_messages', label: 'Unread Messages', icon: MailWarning },
]

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    AdminApi.dashboard()
      .then((res) => setStats(res.data))
      .catch((err) => setError(err.message))
  }, [])

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-text-main">Dashboard</h1>
      <p className="mt-1 text-sm text-text-muted">Overview of orders, content, and customers.</p>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CARDS.map(({ key, label, icon: Icon, money }) => (
          <div key={key} className="card-base flex items-center gap-4 p-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple/10 text-purple-bright">
              <Icon size={19} />
            </div>
            <div>
              <p className="text-xs text-text-muted">{label}</p>
              <p className="mt-0.5 text-xl font-bold text-text-main">
                {stats ? (money ? `$${toDollars(stats[key])}` : stats[key]) : '—'}
              </p>
            </div>
          </div>
        ))}
      </div>
    </AdminLayout>
  )
}
