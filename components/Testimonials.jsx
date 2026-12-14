import Link from 'next/link'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Pagination, Autoplay } from 'swiper/modules'
import { testimonials } from '../data/testimonials.js'
import TestimonialCard from './TestimonialCard.jsx'
import 'swiper/css'
import 'swiper/css/pagination'

export default function Testimonials() {
  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-xl font-bold text-text-main">What Our Users Say</h2>
        <Link href="/#" onClick={(e) => e.preventDefault()} className="text-sm font-semibold text-purple-bright transition-colors hover:text-white">
          View All
        </Link>
      </div>
      <Swiper
        modules={[Pagination, Autoplay]}
        pagination={{ clickable: true, el: '.testimonial-pagination' }}
        autoplay={{ delay: 5000, disableOnInteraction: true }}
        slidesPerView={1}
        className="!pb-2"
      >
        {testimonials.map((t) => (
          <SwiperSlide key={t.name} className="!h-auto">
            <TestimonialCard testimonial={t} />
          </SwiperSlide>
        ))}
      </Swiper>
      <div className="testimonial-pagination mt-6 flex items-center justify-center gap-2 [&_.swiper-pagination-bullet]:h-2 [&_.swiper-pagination-bullet]:w-2 [&_.swiper-pagination-bullet]:rounded-full [&_.swiper-pagination-bullet]:bg-border [&_.swiper-pagination-bullet]:opacity-100 [&_.swiper-pagination-bullet-active]:bg-purple-bright [&_.swiper-pagination-bullet-active]:w-5 [&_.swiper-pagination-bullet]:transition-all [&_.swiper-pagination-bullet]:duration-300" />
    </section>
  )
}
