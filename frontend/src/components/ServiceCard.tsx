import { Check, Clock } from 'lucide-react'
import type { ReactNode } from 'react'
import { duration, money } from '@/lib/format'
import type { Service } from '@/lib/types'
import { cn } from '@/lib/utils'

export function ServiceCard({
  service,
  selected,
  featured,
  footer,
  onSelect,
}: {
  service: Service
  selected?: boolean
  featured?: boolean
  footer?: ReactNode
  onSelect?: () => void
}) {
  const Comp = onSelect ? 'button' : 'div'
  return (
    <Comp
      type={onSelect ? 'button' : undefined}
      onClick={onSelect}
      aria-pressed={onSelect ? !!selected : undefined}
      className={cn(
        'group relative flex h-full flex-col rounded-2xl border bg-card p-6 text-left shadow-xs transition-all',
        onSelect && 'hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-md',
        selected && 'border-brass ring-2 ring-brass/40',
        featured && !selected && 'border-foreground/20',
      )}
    >
      {featured && (
        <span className="absolute -top-2.5 left-6 rounded-full bg-brass px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-wider text-brass-foreground">
          Most booked
        </span>
      )}
      {selected && (
        <span className="absolute right-4 top-4 grid size-6 place-items-center rounded-full bg-brass text-brass-foreground">
          <Check className="size-3.5" strokeWidth={3} />
        </span>
      )}
      <h3 className="pr-8 text-xl font-semibold">{service.name}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{service.description}</p>
      <div className="mt-6 flex items-end justify-between gap-3">
        <div>
          <div className="font-heading text-3xl font-semibold">{money(service.priceCents)}</div>
          <div className="mt-0.5 text-xs text-muted-foreground">{money(service.depositCents)} deposit to book</div>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
          <Clock className="size-3.5" />
          {duration(service.durationMinutes)}
        </div>
      </div>
      {footer && <div className="mt-6">{footer}</div>}
    </Comp>
  )
}
