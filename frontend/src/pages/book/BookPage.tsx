import { useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, ArrowRight, Check, Loader2, Lock } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { PageContainer } from '@/components/layout/PageContainer'
import { SignInCard } from '@/components/layout/SignInCard'
import { Button } from '@/components/ui/button'
import { keys, useCreateBooking, useMe, useServices } from '@/hooks/queries'
import { ApiError } from '@/lib/api'
import { dateShort, duration, money, pianoLabels, time } from '@/lib/format'
import type { Service } from '@/lib/types'
import { cn } from '@/lib/utils'
import { clearBookingDraft, toDate, useBookingDraft, type BookingDraft } from './draft'
import { DateTimeStep } from './steps/DateTimeStep'
import { detailsSchema } from './detailsSchema'
import { DetailsStep } from './steps/DetailsStep'
import { ReviewStep } from './steps/ReviewStep'
import { ServiceStep } from './steps/ServiceStep'

const STEPS = ['Service', 'Date & time', 'Details', 'Review'] as const
const DETAILS_FORM = 'booking-details'

/** Furthest step the draft has enough data for. */
function maxReachable(d: BookingDraft, service: Service | undefined) {
  if (!service) return 0
  if (!d.date || !d.time || toDate(d.date, d.time) <= new Date()) return 1
  if (!detailsSchema.safeParse(d).success) return 2
  return 3
}

function Stepper({ current, reachable, onGo }: { current: number; reachable: number; onGo: (i: number) => void }) {
  return (
    <ol className="mb-10 flex items-center gap-2 sm:gap-3">
      {STEPS.map((label, i) => {
        const done = i < current
        const active = i === current
        const clickable = i <= reachable && !active
        return (
          <li key={label} className="flex flex-1 items-center gap-2 sm:gap-3 last:flex-none">
            <button
              type="button"
              disabled={!clickable}
              onClick={() => onGo(i)}
              aria-current={active ? 'step' : undefined}
              className="flex items-center gap-2 disabled:cursor-default"
            >
              <span
                className={cn(
                  'grid size-8 shrink-0 place-items-center rounded-full border text-sm font-medium transition-colors',
                  active && 'border-primary bg-primary text-primary-foreground',
                  done && 'border-brass bg-brass text-brass-foreground',
                  !active && !done && 'bg-card text-muted-foreground',
                )}
              >
                {done ? <Check className="size-4" strokeWidth={3} /> : i + 1}
              </span>
              <span className={cn('hidden text-sm sm:inline', active ? 'font-medium' : 'text-muted-foreground')}>{label}</span>
            </button>
            {i < STEPS.length - 1 && <span className={cn('h-px flex-1', done ? 'bg-brass' : 'bg-border')} />}
          </li>
        )
      })}
    </ol>
  )
}

function Summary({ service, draft }: { service?: Service; draft: BookingDraft }) {
  const start = draft.date && draft.time ? toDate(draft.date, draft.time) : undefined
  return (
    <aside className="rounded-2xl border bg-card p-5 shadow-xs lg:sticky lg:top-24">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Your visit</p>
      {service ? (
        <>
          <p className="mt-2 font-heading text-xl font-semibold">{service.name}</p>
          <p className="text-sm text-muted-foreground">{duration(service.durationMinutes)}</p>
        </>
      ) : (
        <p className="mt-2 text-sm text-muted-foreground">No service selected yet.</p>
      )}
      <dl className="mt-4 space-y-2 border-t pt-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">When</dt>
          <dd className="text-right">{start ? `${dateShort(start)}, ${time(start)}` : '—'}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Piano</dt>
          <dd>{pianoLabels[draft.pianoType]}</dd>
        </div>
      </dl>
      {service && (
        <div className="mt-4 space-y-1 border-t pt-4 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Price</span><span>{money(service.priceCents)}</span></div>
          <div className="flex justify-between font-medium"><span>Deposit today</span><span>{money(service.depositCents)}</span></div>
        </div>
      )}
      <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Lock className="size-3.5" /> Secure payment by Stripe
      </p>
    </aside>
  )
}

export default function BookPage() {
  const { data: services, isPending: servicesLoading } = useServices()
  const { data: me, isPending: meLoading } = useMe()
  const { draft, update } = useBookingDraft()
  const createBooking = useCreateBooking()
  const qc = useQueryClient()
  const [params, setParams] = useSearchParams()
  const [conflict, setConflict] = useState<string | null>(null)
  const [serverErrors, setServerErrors] = useState<Record<string, string>>()
  const [redirecting, setRedirecting] = useState(false)

  // Deep link from the landing page: /book?service=2
  useEffect(() => {
    const id = Number(params.get('service'))
    if (id) {
      if (id !== draft.serviceId) update({ serviceId: id, step: 1, time: undefined })
      setParams({}, { replace: true })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const service = services?.find((s) => s.id === draft.serviceId)
  const reachable = servicesLoading ? draft.step : maxReachable(draft, service)
  const step = Math.min(draft.step, reachable)
  const goTo = (s: number) => update({ step: s })

  const pay = async () => {
    if (!service || !draft.date || !draft.time) return
    setConflict(null)
    setServerErrors(undefined)
    try {
      const res = await createBooking.mutateAsync({
        serviceId: service.id,
        startsAt: toDate(draft.date, draft.time).toISOString(),
        address: draft.address.trim(),
        pianoType: draft.pianoType,
        pianoNotes: draft.pianoNotes.trim() || undefined,
      })
      setRedirecting(true)
      clearBookingDraft()
      window.location.assign(res.checkoutUrl)
    } catch (e) {
      if (!(e instanceof ApiError)) {
        toast.error('Network error. Check your connection and try again.')
        return
      }
      if (e.status === 409) {
        setConflict(`${e.message}. Please choose another time.`)
        update({ step: 1, time: undefined })
      } else if (e.status === 400 && e.fieldErrors.startsAt) {
        setConflict(`Start time: ${e.fieldErrors.startsAt}`)
        update({ step: 1, time: undefined })
      } else if (e.status === 400 && (e.fieldErrors.address || e.fieldErrors.pianoNotes)) {
        setServerErrors(e.fieldErrors)
        update({ step: 2 })
      } else if (e.status === 401) {
        qc.setQueryData(keys.me, null)
        toast.error('Your session expired. Please sign in again.')
      } else {
        toast.error(e.message)
      }
    }
  }

  const busy = createBooking.isPending || redirecting

  return (
    <PageContainer>
      <div className="mb-8">
        <p className="text-sm font-medium uppercase tracking-widest text-brass">Book a visit</p>
        <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">Schedule your piano service</h1>
      </div>

      <Stepper current={step} reachable={reachable} onGo={goTo} />

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div key={step} className="min-w-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
          {step === 0 && (
            <ServiceStep
              services={services}
              loading={servicesLoading}
              selectedId={draft.serviceId}
              onSelect={(id) => update({ serviceId: id, step: 1, time: id === draft.serviceId ? draft.time : undefined })}
            />
          )}
          {step === 1 && (
            <DateTimeStep
              service={service}
              date={draft.date}
              time={draft.time}
              conflict={conflict}
              onChange={(patch) => {
                setConflict(null)
                update(patch)
              }}
            />
          )}
          {step === 2 && (
            <DetailsStep
              formId={DETAILS_FORM}
              defaults={{ address: draft.address, pianoType: draft.pianoType, pianoNotes: draft.pianoNotes }}
              serverErrors={serverErrors}
              onChange={update}
              onValid={() => goTo(3)}
            />
          )}
          {step === 3 && service && (
            <>
              <ReviewStep service={service} draft={draft} goTo={goTo} />
              {!meLoading && !me && (
                <SignInCard
                  className="mt-6"
                  title="Sign in to pay your deposit"
                  description="Your booking details are saved. Sign in with Google and you'll come right back here."
                  returnTo="/book"
                />
              )}
            </>
          )}

          {/* Navigation */}
          <div className="mt-8 flex items-center justify-between gap-3 border-t pt-6">
            {step > 0 ? (
              <Button variant="ghost" size="lg" onClick={() => goTo(step - 1)} disabled={busy}>
                <ArrowLeft /> Back
              </Button>
            ) : (
              <span />
            )}
            {step === 0 && (
              <Button size="xl" disabled={!service} onClick={() => goTo(1)}>
                Continue <ArrowRight />
              </Button>
            )}
            {step === 1 && (
              <Button size="xl" disabled={!draft.date || !draft.time} onClick={() => goTo(2)}>
                Continue <ArrowRight />
              </Button>
            )}
            {step === 2 && (
              <Button size="xl" type="submit" form={DETAILS_FORM}>
                Review booking <ArrowRight />
              </Button>
            )}
            {step === 3 && service && me && (
              <Button size="xl" variant="brass" onClick={pay} disabled={busy}>
                {busy ? <Loader2 className="animate-spin" /> : <Lock />}
                {redirecting ? 'Redirecting to Stripe…' : `Pay ${money(service.depositCents)} deposit`}
              </Button>
            )}
          </div>
        </div>

        <div className="order-first lg:order-none">
          <Summary service={service} draft={draft} />
        </div>
      </div>
    </PageContainer>
  )
}
