import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import BlogForm from '../../../components/admin/BlogForm.jsx'
import { AdminApi } from '../../../lib/api/resources.js'

export default function EditBlogPost() {
  const router = useRouter()
  const { id } = router.query
  const [post, setPost] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    AdminApi.blogGet(id)
      .then((res) => setPost(res.data))
      .catch((err) => setError(err.message))
  }, [id])

  return (
    <AdminLayout>
      <Link href="/admin/blog" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-main">
        <ArrowLeft size={14} /> Back to Blog
      </Link>
      <h1 className="mt-3 text-2xl font-bold text-text-main">Edit Post</h1>
      {error && <p className="mt-4 text-sm text-red-400">{error}</p>}
      {post && <BlogForm post={post} />}
    </AdminLayout>
  )
}
