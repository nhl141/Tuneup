import { CalendarDays, Clock, MapPin, Music2, Pencil, StickyNote } from 'lucide-react'
import type { ReactNode } from 'react'
import { dateLong, duration, money, pianoLabels, timeRange } from '@/lib/format'
import type { Service } from '@/lib/types'
import type { BookingDraft } from '../draft'
import { toDate } from '../draft'
import { StepHeading } from './ServiceStep'

function Row({ icon, label, children, onEdit }: { icon: ReactNode; label: string; children: ReactNode; onEdit?: () => void }) {
  return (
    <div className="flex gap-4 py-4">
      <span className="mt-0.5 text-muted-foreground">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
        <div className="mt-1 break-words">{children}</div>
      </div>
      {onEdit && (
        <button type="button" onClick={onEdit} className="self-start text-sm text-muted-foreground hover:text-foreground" aria-label={`Edit ${label}`}>
          <Pencil className="size-4" />
        </button>
      )}
    </div>
  )
}

export function ReviewStep({ service, draft, goTo }: { service: Service; draft: BookingDraft; goTo: (step: number) => void }) {
  const start = toDate(draft.date!, draft.time!)
  const end = new Date(start.getTime() + service.durationMinutes * 60_000)
  return (
    <div>
      <StepHeading title="Review your booking" subtitle="Check the details, then pay the deposit to hold your slot." />
      <div className="divide-y rounded-2xl border bg-card px-5">
        <Row icon={<Music2 className="size-5" />} label="Service" onEdit={() => goTo(0)}>
          <span className="font-medium">{service.name}</span>
          <span className="text-muted-foreground"> · {duration(service.durationMinutes)}</span>
        </Row>
        <Row icon={<CalendarDays className="size-5" />} label="Date" onEdit={() => goTo(1)}>
          {dateLong(start)}
        </Row>
        <Row icon={<Clock className="size-5" />} label="Time" onEdit={() => goTo(1)}>
          {timeRange(start, end)}
        </Row>
        <Row icon={<MapPin className="size-5" />} label="Address" onEdit={() => goTo(2)}>
          {draft.address}
        </Row>
        <Row icon={<StickyNote className="size-5" />} label="Piano" onEdit={() => goTo(2)}>
          {pianoLabels[draft.pianoType]}
          {draft.pianoNotes && <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{draft.pianoNotes}</p>}
        </Row>
      </div>

      <div className="mt-6 rounded-2xl border bg-muted/40 p-5 text-sm">
        <div className="flex justify-between"><span>Service price</span><span>{money(service.priceCents)}</span></div>
        <div className="mt-2 flex justify-between text-muted-foreground">
          <span>Balance due at visit</span><span>{money(service.priceCents - service.depositCents)}</span>
        </div>
        <div className="mt-3 flex items-baseline justify-between border-t pt-3">
          <span className="font-medium">Deposit due now</span>
          <span className="font-heading text-2xl font-semibold">{money(service.depositCents)}</span>
        </div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        You&apos;ll be redirected to Stripe to pay securely. Your slot is held for 30 minutes while you complete payment.
      </p>
    </div>
  )
}
