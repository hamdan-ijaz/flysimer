import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import { AdminApi } from '../../../lib/api/resources.js'

export default function EditPackage() {
  const router = useRouter()
  const { id } = router.query
  const [pkg, setPkg] = useState(null)
  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!id) return
    AdminApi.packageGet(id)
      .then((res) => {
        setPkg(res.data)
        setForm({
          retail_price_cents: res.data.retail_price_cents,
          paddle_price_id: res.data.paddle_price_id || '',
          is_active: res.data.is_active,
          is_featured: res.data.is_featured,
        })
      })
      .catch((err) => setError(err.message))
  }, [id])

  const update = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm({ ...form, [field]: value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      await AdminApi.packageUpdate(id, { ...form, retail_price_cents: Number(form.retail_price_cents) })
      router.push('/admin/packages')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminLayout>
      <Link href="/admin/packages" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-main">
        <ArrowLeft size={14} /> Back to Packages
      </Link>
      <h1 className="mt-3 text-2xl font-bold text-text-main">Edit Package</h1>
      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      {pkg && form && (
        <>
          <div className="card-base mt-6 grid grid-cols-3 gap-4 p-5 text-sm text-text-muted">
            <div>Name: <span className="text-text-secondary">{pkg.name}</span></div>
            <div>Country: <span className="text-text-secondary">{pkg.country_code || '—'}</span></div>
            <div>Type: <span className="text-text-secondary">{pkg.type}</span></div>
            <div>Data: <span className="text-text-secondary">{pkg.data_mb}MB</span></div>
            <div>Validity: <span className="text-text-secondary">{pkg.validity_days}d</span></div>
            <div>Wholesale: <span className="text-text-secondary">${(pkg.wholesale_price_cents / 100).toFixed(2)}</span></div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-text-secondary">Retail Price (cents)</label>
              <input type="number" value={form.retail_price_cents} onChange={update('retail_price_cents')} className="input-base" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-text-secondary">Paddle Price ID</label>
              <input value={form.paddle_price_id} onChange={update('paddle_price_id')} className="input-base" />
            </div>
            <label className="flex items-center gap-2 text-sm font-medium text-text-secondary">
              <input type="checkbox" checked={form.is_active} onChange={update('is_active')} className="h-4 w-4" />
              Active
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-text-secondary">
              <input type="checkbox" checked={form.is_featured} onChange={update('is_featured')} className="h-4 w-4" />
              Featured (shown in homepage "Popular" tab)
            </label>
            <div>
              <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </>
      )}
    </AdminLayout>
  )
}
