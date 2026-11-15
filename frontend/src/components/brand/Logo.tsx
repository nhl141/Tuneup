import { Link } from 'react-router'
import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  // Tuning fork over three keys
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn('size-8', className)}>
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path
        d="M12 6v8a4 4 0 0 0 8 0V6M16 18v8"
        className="stroke-brass"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn('flex items-center gap-2.5 font-heading text-xl font-semibold', className)}>
      <LogoMark />
      <span>
        Tune<span className="text-brass">Up</span>
      </span>
    </Link>
  )
}
