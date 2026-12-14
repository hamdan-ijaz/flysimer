import { Star, Quote } from 'lucide-react'

export default function TestimonialCard({ testimonial }) {
  return (
    <div className="card-base card-hover flex h-full flex-col border-l-2 border-l-purple-bright/50 p-6">
      <div className="flex items-center justify-between">
        <Quote size={18} className="text-text-muted" />
        <div className="flex gap-0.5 text-purple-bright">
          {Array.from({ length: testimonial.rating }).map((_, i) => (
            <Star key={i} size={12} fill="currentColor" strokeWidth={0} />
          ))}
        </div>
      </div>
      <p className="mt-4 flex-1 text-sm leading-relaxed text-text-secondary">
        &ldquo;{testimonial.review}&rdquo;
      </p>
      <div className="mt-6 border-t border-border pt-4">
        <p className="text-sm font-semibold text-text-main">{testimonial.name}</p>
        <p className="text-xs text-text-muted">
          {testimonial.role}
          {testimonial.country ? ` · ${testimonial.country}` : ''}
        </p>
      </div>
    </div>
  )
}
