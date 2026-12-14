import Link from 'next/link'
import Image from 'next/image'
import Seo from '../../components/Seo.jsx'
import { ArrowLeft, Calendar, Tag } from 'lucide-react'
import BlogCard from '../../components/BlogCard.jsx'
import Breadcrumb from '../../components/Breadcrumb.jsx'
import { BlogApi } from '../../lib/api/resources.js'
import { mapBlog } from '../../lib/api/mappers.js'
import { sanitizeProps } from '../../lib/sanitizeProps.js'

export default function BlogDetails({ blog, related }) {
  return (
    <>
      <Seo
        title={blog.seoTitle || blog.title}
        description={blog.seoDescription || blog.excerpt}
        path={`/blog/${blog.slug}`}
        image={blog.image}
      />
      <Breadcrumb items={[{ label: 'Blog', to: '/blog' }, { label: blog.title }]} />
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0">
          <Image src={blog.image} alt={blog.title} fill priority sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg-primary via-bg-primary/85 to-bg-primary/50" />
        </div>
        <div className="container-app relative flex min-h-[360px] flex-col justify-end py-14">
          <Link href="/blog" className="mb-6 flex w-fit items-center gap-1.5 text-xs font-semibold text-white/80 hover:text-white">
            <ArrowLeft size={14} /> Back to Blog
          </Link>
          <span className="pill-label w-fit">{blog.category}</span>
          <h1 className="mt-4 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-white md:text-5xl">
            {blog.title}
          </h1>
          <div className="mt-5 flex items-center gap-5 text-xs text-white/75">
            <span className="flex items-center gap-1.5"><Calendar size={13} /> {blog.date}</span>
            <span className="flex items-center gap-1.5"><Tag size={13} /> {blog.category}</span>
          </div>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-app max-w-3xl">
          {blog.content ? (
            <div
              className="legal-content text-[15px] leading-[1.85]"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />
          ) : (
            <p className="text-[15px] leading-[1.85] text-text-secondary">{blog.excerpt}</p>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="section-pad bg-bg-secondary">
          <div className="container-app">
            <h2 className="section-heading mb-8">More Articles</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((b) => (
                <BlogCard key={b.slug} blog={b} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}

export async function getStaticPaths() {
  const res = await BlogApi.list().catch(() => ({ data: [] }))
  const paths = (res.data || []).map((p) => ({ params: { slug: p.slug } }))
  return { paths, fallback: 'blocking' }
}

export async function getStaticProps({ params }) {
  const [detailRes, listRes] = await Promise.all([
    BlogApi.get(params.slug).catch(() => null),
    BlogApi.list().catch(() => ({ data: [] })),
  ])

  if (!detailRes?.data) {
    return { notFound: true, revalidate: 300 }
  }

  const related = (listRes.data || [])
    .map(mapBlog)
    .filter((b) => b.slug !== params.slug)
    .slice(0, 3)

  return {
    props: sanitizeProps({ blog: mapBlog(detailRes.data), related }),
    revalidate: 300,
  }
}
