import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight } from 'lucide-react'

export default function BlogCard({ blog }) {
  return (
    <Link href={`/blog/${blog.slug}`} className="card-base card-hover group flex flex-col overflow-hidden">
      <div className="relative h-44 overflow-hidden">
        <Image
          src={blog.image}
          alt={blog.title}
          fill
          loading="lazy"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <span className="eyebrow">{blog.category}</span>
        <h3 className="mt-3 text-base font-bold leading-snug text-text-main">{blog.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-text-muted line-clamp-2">{blog.excerpt}</p>
        <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
          <span className="text-xs text-text-muted">{blog.date}</span>
          <span className="flex items-center gap-1 text-xs font-semibold text-purple-bright transition-all duration-300 group-hover:gap-2">
            Read More <ArrowRight size={13} />
          </span>
        </div>
      </div>
    </Link>
  )
}
