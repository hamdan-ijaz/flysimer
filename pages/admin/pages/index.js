import { useEffect, useState } from 'react'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import { AdminApi } from '../../../lib/api/resources.js'

export default function AdminPages() {
  const [pages, setPages] = useState(null)
  const [activeId, setActiveId] = useState(null)
  const [form, setForm] = useState({ title: '', content: '', seo_description: '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState(null)

  useEffect(() => {
    AdminApi.pagesList()
      .then((res) => {
        setPages(res.data)
        if (res.data.length) selectPage(res.data[0])
      })
      .catch((err) => setError(err.message))
  }, [])

  const selectPage = (page) => {
    setActiveId(page.id)
    setForm({
      title: page.title,
      content: page.content,
      seo_description: page.seo_description ?? '',
    })
    setSavedAt(null)
  }

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const res = await AdminApi.pagesUpdate(activeId, form)
      setPages((prev) => prev.map((p) => (p.id === activeId ? res.data : p)))
      setSavedAt(Date.now())
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const activePage = pages?.find((p) => p.id === activeId)

  return (
    <AdminLayout>
      <h1 className="text-2xl font-bold text-text-main">Pages</h1>
      <p className="mt-1 text-sm text-text-muted">Edit the content of static legal/info pages.</p>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="mt-6 grid grid-cols-[220px_1fr] gap-6">
        <div className="card-base p-2">
          {pages?.map((page) => (
            <button
              key={page.id}
              onClick={() => selectPage(page)}
              className={`block w-full rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                activeId === page.id
                  ? 'bg-brand-gradient text-white'
                  : 'text-text-secondary hover:bg-white/5 hover:text-text-main'
              }`}
            >
              /{page.slug}
            </button>
          ))}
        </div>

        {activePage && (
          <form onSubmit={handleSave} className="card-base flex flex-col gap-5 p-6">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-text-secondary">Title</label>
              <input required value={form.title} onChange={update('title')} className="input-base" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-text-secondary">SEO Description</label>
              <input value={form.seo_description} onChange={update('seo_description')} className="input-base" maxLength={500} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-text-secondary">Content (HTML)</label>
              <textarea
                required
                rows={18}
                value={form.content}
                onChange={update('content')}
                className="input-base !h-auto resize-y font-mono text-xs"
              />
            </div>
            <div className="flex items-center gap-3">
              <button type="submit" disabled={saving} className="btn-primary disabled:opacity-60">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
              {savedAt && <span className="text-xs text-green-400">Saved.</span>}
            </div>
          </form>
        )}
      </div>
    </AdminLayout>
  )
}
