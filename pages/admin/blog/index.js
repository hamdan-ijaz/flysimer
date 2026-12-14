import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import { AdminApi } from '../../../lib/api/resources.js'

export default function AdminBlogList() {
  const [posts, setPosts] = useState(null)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const load = () => {
    AdminApi.blogList()
      .then((res) => setPosts(res.data))
      .catch((err) => setError(err.message))
  }

  useEffect(load, [])

  const handleDelete = async (id) => {
    if (!confirm('Delete this post? This cannot be undone.')) return
    setDeletingId(id)
    try {
      await AdminApi.blogDelete(id)
      setPosts((prev) => prev.filter((p) => p.id !== id))
    } catch (err) {
      setError(err.message)
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <AdminLayout>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-main">Blog Posts</h1>
          <p className="mt-1 text-sm text-text-muted">Create and manage blog content.</p>
        </div>
        <Link href="/admin/blog/new" className="btn-primary">
          <Plus size={16} /> New Post
        </Link>
      </div>

      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

      <div className="card-base mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-text-muted">
              <th className="px-4 py-3 font-medium">Title</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Created</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {posts?.map((post) => (
              <tr key={post.id} className="border-b border-border/50 last:border-0">
                <td className="px-4 py-3 text-text-main">{post.title}</td>
                <td className="px-4 py-3 text-text-secondary">{post.category}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      post.status === 'published'
                        ? 'bg-green-500/10 text-green-400'
                        : 'bg-white/5 text-text-muted'
                    }`}
                  >
                    {post.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-text-secondary">
                  {new Date(post.created_at).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Link
                      href={`/admin/blog/${post.id}`}
                      className="rounded-lg p-2 text-text-secondary hover:bg-white/5 hover:text-text-main"
                    >
                      <Pencil size={15} />
                    </Link>
                    <button
                      onClick={() => handleDelete(post.id)}
                      disabled={deletingId === post.id}
                      className="rounded-lg p-2 text-text-secondary hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {posts && posts.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-text-muted">
                  No blog posts yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  )
}
