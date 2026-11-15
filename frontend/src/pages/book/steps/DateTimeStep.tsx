import { addDays, format, startOfDay } from 'date-fns'
import { AlertTriangle, CalendarX2 } from 'lucide-react'
import { useMemo } from 'react'
import { Calendar } from '@/components/ui/calendar'
import { duration } from '@/lib/format'
import type { Service } from '@/lib/types'
import { cn } from '@/lib/utils'
import { BOOKING_WINDOW_DAYS, slotsFor, toDate } from '../draft'
import { StepHeading } from './ServiceStep'

const groups = [
  { label: 'Morning', test: (h: number) => h < 12 },
  { label: 'Afternoon', test: (h: number) => h >= 12 },
]

export function DateTimeStep({
  service,
  date,
  time,
  conflict,
  onChange,
}: {
  service: Service | undefined
  date?: string
  time?: string
  conflict?: string | null
  onChange: (patch: { date?: string; time?: string }) => void
}) {
  const today = startOfDay(new Date())
  const selectedDay = date ? toDate(date) : undefined
  const slots = useMemo(() => (selectedDay ? slotsFor(selectedDay, service) : []), [date, service]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <StepHeading
        title="When should we come?"
        subtitle={service ? `${service.name} takes about ${duration(service.durationMinutes)}.` : undefined}
      />

      {conflict && (
        <div role="alert" className="mb-5 flex gap-3 rounded-xl border border-amber-500/30 bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-400/10 dark:text-amber-100">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <p>{conflict}</p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
        <div className="rounded-2xl border bg-card p-3 shadow-xs">
          <Calendar
            mode="single"
            selected={selectedDay}
            onSelect={(d) => d && onChange({ date: format(d, 'yyyy-MM-dd'), time: undefined })}
            disabled={[{ before: today }, { after: addDays(today, BOOKING_WINDOW_DAYS) }]}
            startMonth={today}
            endMonth={addDays(today, BOOKING_WINDOW_DAYS)}
            className="mx-auto [--cell-size:--spacing(10)]"
          />
        </div>

        <div className="min-w-0">
          {!selectedDay ? (
            <div className="grid h-full min-h-48 place-items-center rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              Pick a day to see available start times.
            </div>
          ) : slots.length === 0 ? (
            <div className="grid h-full min-h-48 place-items-center rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              <div>
                <CalendarX2 className="mx-auto mb-2 size-6" />
                No start times left on this day. Try another date.
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <p className="font-medium">{format(selectedDay, 'EEEE, MMMM d')}</p>
              {groups.map((g) => {
                const list = slots.filter((s) => g.test(Number(s.slice(0, 2))))
                if (!list.length) return null
                return (
                  <div key={g.label}>
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">{g.label}</p>
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                      {list.map((s) => {
                        const selected = s === time
                        return (
                          <button
                            key={s}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => onChange({ time: s })}
                            className={cn(
                              'rounded-xl border bg-card px-2 py-2.5 text-sm font-medium tabular-nums transition-colors hover:border-foreground/30',
                              selected && 'border-primary bg-primary text-primary-foreground hover:border-primary',
                            )}
                          >
                            {format(toDate('2000-01-01', s), 'h:mm a')}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
              <p className="text-xs text-muted-foreground">Times shown in your local time zone.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
