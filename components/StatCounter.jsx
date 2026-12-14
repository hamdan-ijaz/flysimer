import { useCountUp } from '../hooks/useCountUp.js'

export default function StatCounter({ value, label, inView, className = '' }) {
  const match = value.match(/^(\d+)(.*)$/)
  const target = match ? parseInt(match[1], 10) : 0
  const suffix = match ? match[2] : value
  const count = useCountUp(target, inView)

  return (
    <div className={className}>
      <p className="text-2xl font-extrabold text-white md:text-3xl font-display">
        {match ? count : value}
        {match && suffix}
      </p>
      <p className="mt-1 text-xs font-medium text-white/70">{label}</p>
    </div>
  )
}
