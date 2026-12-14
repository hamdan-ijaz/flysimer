import Link from 'next/link'
import Image from 'next/image'

export default function Logo({ className = '' }) {
  return (
    <Link href="/" className={`flex items-center ${className}`}>
      <Image
        src="/images/logo.png"
        alt="flysimer"
        width={160}
        height={40}
        priority
        className="h-8 w-auto object-contain md:h-9"
      />
    </Link>
  )
}
