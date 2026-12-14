import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import { AdminApi } from '../../../lib/api/resources.js'

export default function AdminWebhookDetail() {
  const router = useRouter()
  const { id } = router.query
  const [log, setLog] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    AdminApi.webhookGet(id)
      .then((res) => setLog(res.data))
      .catch((err) => setError(err.message))
  }, [id])

  return (
    <AdminLayout>
      <Link href="/admin/webhooks" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-main">
        <ArrowLeft size={14} /> Back to Webhooks
      </Link>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      {log && (
        <div className="card-base mt-4 p-6">
          <h1 className="text-xl font-bold text-text-main">{log.event_type}</h1>
          <p className="mt-1 text-sm text-text-secondary">{log.source} &middot; {new Date(log.created_at).toLocaleString()}</p>
          <div className="mt-4 flex gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${log.signature_verified ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
              {log.signature_verified ? 'Signature Verified' : 'Signature Invalid'}
            </span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${log.processed ? 'bg-green-500/10 text-green-400' : 'bg-white/5 text-text-muted'}`}>
              {log.processed ? 'Processed' : 'Not Processed'}
            </span>
          </div>
          <pre className="mt-5 overflow-x-auto rounded-xl bg-black/30 p-4 text-xs text-text-secondary">
            {JSON.stringify(log.payload, null, 2)}
          </pre>
        </div>
      )}
    </AdminLayout>
  )
}
