import { useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import Seo from '../../components/Seo.jsx'
import { Search, ArrowRight } from 'lucide-react'
import PageHeader from '../../components/PageHeader.jsx'
import Breadcrumb from '../../components/Breadcrumb.jsx'
import BlogCard from '../../components/BlogCard.jsx'
import { BlogApi } from '../../lib/api/resources.js'
import { mapBlog } from '../../lib/api/mappers.js'
import { sanitizeProps } from '../../lib/sanitizeProps.js'
import useDebounce from '../../hooks/useDebounce.js'

const PAGE_SIZE = 6

export default function Blog({ blogs }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [page, setPage] = useState(1)
  const debouncedQuery = useDebounce(query, 200)

  const categories = useMemo(() => [...new Set(blogs.map((b) => b.category))], [blogs])
  const featuredBlog = blogs[0]
  const rest = blogs.slice(1)

  const filtered = useMemo(() => {
    let list = rest
    if (category !== 'All') list = list.filter((b) => b.category === category)
    if (debouncedQuery.trim()) list = list.filter((b) => b.title.toLowerCase().includes(debouncedQuery.toLowerCase()))
    return list
  }, [rest, debouncedQuery, category])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  return (
    <>
      <Seo title="Blog" description="Travel tips, eSIM guides, and destination insights from the flysimer team." path="/blog" />
      <Breadcrumb items={[{ label: 'Blog' }]} />
      <PageHeader
        eyebrow="Flysimer Journal"
        title="Latest from Our Blog"
        description="Travel tech guides, destination tips, and everything you need to know about staying connected on the road."
      />

      <section className="section-pad">
        <div className="container-app">
          {featuredBlog && (
            <Link
              href={`/blog/${featuredBlog.slug}`}
              className="card-base card-hover mb-14 grid grid-cols-1 overflow-hidden lg:grid-cols-2"
            >
              <div className="relative h-56 overflow-hidden lg:h-full">
                <Image src={featuredBlog.image} alt={featuredBlog.title} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
              </div>
              <div className="flex flex-col justify-center p-8 md:p-10">
                <span className="pill-label w-fit">Featured</span>
                <span className="eyebrow mt-4">{featuredBlog.category}</span>
                <h2 className="mt-3 text-2xl font-extrabold leading-tight text-text-main md:text-3xl">{featuredBlog.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-text-muted">{featuredBlog.excerpt}</p>
                <div className="mt-6 flex items-center gap-4 text-xs text-text-muted">
                  <span>{featuredBlog.date}</span>
                  <span className="flex items-center gap-1 font-semibold text-purple-bright">
                    Read Article <ArrowRight size={13} />
                  </span>
                </div>
              </div>
            </Link>
          )}

          <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-2">
              {['All', ...categories].map((c) => (
                <button
                  key={c}
                  onClick={() => { setCategory(c); setPage(1) }}
                  className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-300 ${
                    category === c
                      ? 'border-transparent bg-brand-gradient text-white'
                      : 'border-border text-text-secondary hover:border-purple-bright/60 hover:text-text-main'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 rounded-full border border-border bg-white/5 p-1.5 pl-4 md:w-72">
              <input
                type="text"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1) }}
                placeholder="Search articles..."
                className="w-full bg-transparent text-sm text-text-main placeholder:text-text-muted outline-none"
              />
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-white">
                <Search size={13} />
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pageItems.map((blog) => (
              <BlogCard key={blog.slug} blog={blog} />
            ))}
          </div>

          {pageItems.length === 0 && (
            <p className="py-16 text-center text-sm text-text-muted">No articles match your search.</p>
          )}

          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-2">
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-all duration-300 ${
                    page === i + 1
                      ? 'bg-brand-gradient text-white'
                      : 'border border-border text-text-secondary hover:border-purple-bright/60'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  )
}

export async function getStaticProps() {
  const res = await BlogApi.list().catch(() => ({ data: [] }))
  return {
    props: sanitizeProps({ blogs: (res.data || []).map(mapBlog) }),
    revalidate: 300,
  }
}
