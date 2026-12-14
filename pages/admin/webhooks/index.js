import { useEffect, useState } from 'react'
import Link from 'next/link'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import { AdminApi } from '../../../lib/api/resources.js'

export default function AdminWebhooks() {
  const [page, setPage] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    AdminApi.webhooksList()
      .then((res) => setPage(res.data))
      .catch((err) => setError(err.message))
  }, [])

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-text-main">Webhooks</h1>
      <p className="mt-1 text-sm text-text-muted">Incoming Paddle webhook calls, logged before signature verification.</p>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="card-base mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-text-muted">
              <th className="px-4 py-3 font-medium">Source</th>
              <th className="px-4 py-3 font-medium">Event</th>
              <th className="px-4 py-3 font-medium">Signature</th>
              <th className="px-4 py-3 font-medium">Processed</th>
              <th className="px-4 py-3 font-medium">Received</th>
            </tr>
          </thead>
          <tbody>
            {page?.data.map((log) => (
              <tr key={log.id} className="border-b border-border/50 last:border-0">
                <td className="px-4 py-3 text-text-secondary">{log.source}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/webhooks/${log.id}`} className="text-text-main hover:text-purple-bright">
                    {log.event_type}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${log.signature_verified ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                    {log.signature_verified ? 'Verified' : 'Invalid'}
                  </span>
                </td>
                <td className="px-4 py-3">{log.processed ? '✓' : '—'}</td>
                <td className="px-4 py-3 text-text-secondary">{new Date(log.created_at).toLocaleString()}</td>
              </tr>
            ))}
            {page && page.data.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-text-muted">No webhook calls yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  )
}
