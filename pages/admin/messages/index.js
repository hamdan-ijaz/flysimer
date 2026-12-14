import { useEffect, useState } from 'react'
import Link from 'next/link'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import { AdminApi } from '../../../lib/api/resources.js'

export default function AdminMessages() {
  const [page, setPage] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    AdminApi.messagesList()
      .then((res) => setPage(res.data))
      .catch((err) => setError(err.message))
  }, [])

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-text-main">Messages</h1>
      <p className="mt-1 text-sm text-text-muted">Contact form submissions.</p>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="card-base mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-text-muted">
              <th className="px-4 py-3 font-medium">From</th>
              <th className="px-4 py-3 font-medium">Subject</th>
              <th className="px-4 py-3 font-medium">Message</th>
              <th className="px-4 py-3 font-medium">Received</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {page?.data.map((msg) => (
              <tr key={msg.id} className="border-b border-border/50 last:border-0">
                <td className="px-4 py-3">
                  <Link href={`/admin/messages/${msg.id}`} className="text-text-main hover:text-purple-bright">
                    {msg.name}
                  </Link>
                  <p className="text-xs text-text-muted">{msg.email}</p>
                </td>
                <td className="px-4 py-3 text-text-secondary">{msg.subject}</td>
                <td className="max-w-xs px-4 py-3 text-text-secondary">
                  <p className="truncate" title={msg.message}>{msg.message}</p>
                </td>
                <td className="px-4 py-3 text-text-secondary">
                  {new Date(msg.created_at).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  {!msg.is_read && (
                    <span className="rounded-full bg-purple/10 px-2.5 py-0.5 text-xs font-medium text-purple-bright">
                      Unread
                    </span>
                  )}
                </td>
              </tr>
            ))}
            {page && page.data.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-text-muted">
                  No messages yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  )
}
