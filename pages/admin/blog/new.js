import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import AdminLayout from '../../../components/admin/AdminLayout.jsx'
import BlogForm from '../../../components/admin/BlogForm.jsx'

export default function NewBlogPost() {
  return (
    <AdminLayout>
      <Link href="/admin/blog" className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-main">
        <ArrowLeft size={14} /> Back to Blog
      </Link>
      <h1 className="mt-3 text-2xl font-bold text-text-main">New Post</h1>
      <BlogForm />
    </AdminLayout>
  )
}
