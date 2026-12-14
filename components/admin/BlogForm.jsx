import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { AdminApi } from '../../lib/api/resources.js'

const DEFAULT_CATEGORIES = ['Tips', 'Guides', 'News', 'Destinations']

export default function BlogForm({ post }) {
  const router = useRouter()
  const isEdit = !!post
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES)
  const [form, setForm] = useState({
    title: post?.title ?? '',
    category: post?.category ?? DEFAULT_CATEGORIES[0],
    excerpt: post?.excerpt ?? '',
    content: post?.content ?? '',
    author_name: post?.author_name ?? '',
    status: post?.status ?? 'draft',
    seo_title: post?.seo_title ?? '',
    seo_description: post?.seo_description ?? '',
  })
  const [image, setImage] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    AdminApi.blogCategories()
      .then((res) => {
        const existing = res.data || []
        setCategories((prev) => Array.from(new Set([...prev, ...existing])))
      })
      .catch(() => {})
  }, [])

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([key, value]) => fd.append(key, value ?? ''))
      if (image) fd.append('image', image)

      if (isEdit) {
        await AdminApi.blogUpdate(post.id, fd)
      } else {
        await AdminApi.blogCreate(fd)
      }
      router.push('/admin/blog')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
      {error && <p className="text-sm text-red-400">{error}</p>}

      <div>
        <label className="mb-1.5 block text-sm font-medium text-text-secondary">Title</label>
        <input required value={form.title} onChange={update('title')} className="input-base" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-secondary">Category</label>
          <input
            required
            list="blog-category-options"
            value={form.category}
            onChange={update('category')}
            placeholder="Pick existing or type a new one"
            className="input-base"
          />
          <datalist id="blog-category-options">
            {categories.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-secondary">Status</label>
          <select value={form.status} onChange={update('status')} className="input-base">
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-text-secondary">Excerpt</label>
        <textarea
          required
          rows={2}
          maxLength={500}
          value={form.excerpt}
          onChange={update('excerpt')}
          className="input-base !h-auto !rounded-2xl resize-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-text-secondary">
          Content (HTML)
        </label>
        <textarea
          required
          rows={14}
          value={form.content}
          onChange={update('content')}
          className="input-base !h-auto !rounded-2xl resize-y font-mono text-xs"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-text-secondary">
          Featured Image
        </label>
        {post?.featured_image && !image && (
          <img
            src={`/uploads/${post.featured_image}`}
            alt=""
            className="mb-2 h-32 w-auto rounded-lg object-cover"
          />
        )}
        <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files[0])} className="text-sm text-text-secondary" />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-text-secondary">Author Name</label>
        <input value={form.author_name} onChange={update('author_name')} className="input-base" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-secondary">SEO Title</label>
          <input value={form.seo_title} onChange={update('seo_title')} className="input-base" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-text-secondary">SEO Description</label>
          <input value={form.seo_description} onChange={update('seo_description')} className="input-base" />
        </div>
      </div>

      <div className="mt-2 flex gap-3">
        <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-60">
          {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Post'}
        </button>
      </div>
    </form>
  )
}
