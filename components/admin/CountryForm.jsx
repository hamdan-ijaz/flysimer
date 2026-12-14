import { useState } from 'react'
import { useRouter } from 'next/router'
import { AdminApi } from '../../lib/api/resources.js'

export default function CountryForm({ country }) {
  const router = useRouter()
  const isEdit = !!country
  const [form, setForm] = useState({
    code: country?.code ?? '',
    name: country?.name ?? '',
    region: country?.region ?? '',
    flag_emoji: country?.flag_emoji ?? '',
    sort_order: country?.sort_order ?? 0,
    is_active: country?.is_active ?? true,
    seo_title: country?.seo_title ?? '',
    seo_description: country?.seo_description ?? '',
    seo_content: country?.seo_content ?? '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const update = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm({ ...form, [field]: value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      if (isEdit) {
        await AdminApi.countryUpdate(country.id, form)
      } else {
        await AdminApi.countryCreate({ ...form, code: form.code.toUpperCase() })
      }
      router.push('/admin/countries')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-secondary">Code (ISO 3166-1 alpha-2)</label>
          <input required disabled={isEdit} maxLength={2} value={form.code} onChange={update('code')} className="input-base uppercase disabled:opacity-60" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-secondary">Name</label>
          <input required value={form.name} onChange={update('name')} className="input-base" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-secondary">Region</label>
          <input value={form.region} onChange={update('region')} className="input-base" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-secondary">Flag Emoji</label>
          <input value={form.flag_emoji} onChange={update('flag_emoji')} className="input-base" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-secondary">Sort Order</label>
          <input type="number" value={form.sort_order} onChange={update('sort_order')} className="input-base" />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm font-medium text-text-secondary">
        <input type="checkbox" checked={form.is_active} onChange={update('is_active')} className="h-4 w-4" />
        Active
      </label>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-text-secondary">SEO Title</label>
        <input value={form.seo_title} onChange={update('seo_title')} className="input-base" />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-text-secondary">SEO Description</label>
        <textarea rows={2} value={form.seo_description} onChange={update('seo_description')} className="input-base !h-auto resize-none" />
      </div>
      <div>
        <label className="mb-1.5 block text-sm font-medium text-text-secondary">SEO Content (HTML)</label>
        <textarea rows={8} value={form.seo_content} onChange={update('seo_content')} className="input-base !h-auto resize-y font-mono text-xs" />
      </div>

      {isEdit && (
        <div className="grid grid-cols-2 gap-4 rounded-xl bg-white/[0.03] p-4 text-sm text-text-muted">
          <div>Package Count (sync-owned): <span className="text-text-secondary">{country.package_count}</span></div>
          <div>Starting Price (sync-owned): <span className="text-text-secondary">{country.starting_price_cents != null ? `$${(country.starting_price_cents / 100).toFixed(2)}` : '—'}</span></div>
        </div>
      )}

      <div className="mt-2">
        <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-60">
          {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Country'}
        </button>
      </div>
    </form>
  )
}
