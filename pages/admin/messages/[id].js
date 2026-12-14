import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { ArrowLeft, Trash2 } from 'lucide-react'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import { AdminApi } from '../../../lib/api/resources.js'

export default function AdminMessageDetail() {
  const router = useRouter()
  const { id } = router.query
  const [msg, setMsg] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    AdminApi.messageGet(id)
      .then((res) => setMsg(res.data))
      .catch((err) => setError(err.message))
  }, [id])

  const handleDelete = async () => {
    if (!confirm('Delete this message?')) return
    try {
      await AdminApi.messageDelete(id)
      router.push('/admin/messages')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <AdminLayout>
      <Link href="/admin/messages" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-main">
        <ArrowLeft size={14} /> Back to Messages
      </Link>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      {msg && (
        <div className="card-base mt-4 p-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-xl font-bold text-text-main">{msg.subject}</h1>
              <p className="mt-1 text-sm text-text-secondary">
                {msg.name} &lt;{msg.email}&gt;
              </p>
              <p className="mt-0.5 text-xs text-text-muted">
                {new Date(msg.created_at).toLocaleString()}
              </p>
            </div>
            <button
              onClick={handleDelete}
              className="rounded-lg p-2 text-text-secondary hover:bg-red-500/10 hover:text-red-400"
            >
              <Trash2 size={16} />
            </button>
          </div>
          <p className="mt-5 whitespace-pre-wrap text-sm leading-relaxed text-text-secondary">
            {msg.message}
          </p>
        </div>
      )}
    </AdminLayout>
  )
}
