import { CalendarDays, CalendarPlus, CheckCircle2, Clock, Loader2, MapPin, XCircle } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { PageContainer } from '@/components/layout/PageContainer'
import { RequireAuth } from '@/components/layout/guards'
import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useMyBookings } from '@/hooks/queries'
import { dateLong, money, pianoLabels, relative, timeRange } from '@/lib/format'
import type { Booking } from '@/lib/types'
import { cn } from '@/lib/utils'

const POLL_MS = 2000
const POLL_LIMIT_MS = 30_000

/** After Stripe redirects back, the webhook may not have landed yet. Poll until it has. */
function PaymentBanner({ booking, polling }: { booking?: Booking; polling: boolean }) {
  const confirmed = booking?.status === 'CONFIRMED'
  const timedOut = !polling && !confirmed
  return (
    <div
      role="status"
      className={cn(
        'mb-8 flex gap-4 rounded-2xl border p-5 animate-in fade-in',
        confirmed
          ? 'border-emerald-500/30 bg-emerald-50 text-emerald-950 dark:bg-emerald-400/10 dark:text-emerald-50'
          : 'bg-card',
      )}
    >
      {confirmed ? (
        <CheckCircle2 className="size-6 shrink-0 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Loader2 className={cn('size-6 shrink-0 text-brass', !timedOut && 'animate-spin')} />
      )}
      <div>
        <p className="font-medium">
          {confirmed ? "You're booked!" : timedOut ? 'Payment received' : 'Confirming your payment…'}
        </p>
        <p className="mt-1 text-sm opacity-80">
          {confirmed
            ? `${booking.serviceName} on ${dateLong(booking.startsAt)}. We'll see you then.`
            : timedOut
              ? 'Confirmation can take a minute. This page will show the update when you refresh.'
              : 'This usually takes just a few seconds.'}
        </p>
      </div>
    </div>
  )
}

function CancelledBanner() {
  return (
    <div role="status" className="mb-8 flex gap-4 rounded-2xl border bg-card p-5">
      <XCircle className="size-6 shrink-0 text-muted-foreground" />
      <div>
        <p className="font-medium">Checkout cancelled</p>
        <p className="mt-1 text-sm text-muted-foreground">
          No payment was taken. Your requested time is held for about 30 minutes, then released automatically.
        </p>
        <Button asChild variant="outline" size="sm" className="mt-3">
          <Link to="/book">Book again</Link>
        </Button>
      </div>
    </div>
  )
}

function BookingCard({ b }: { b: Booking }) {
  const past = b.status === 'COMPLETED' || b.status === 'CANCELLED'
  return (
    <article className={cn('flex flex-col gap-4 rounded-2xl border bg-card p-5 sm:flex-row sm:items-center', past && 'opacity-80')}>
      <div className="flex w-full items-center gap-4 sm:w-auto">
        <div className="grid w-16 shrink-0 place-items-center rounded-xl border bg-muted/50 py-2 text-center">
          <span className="text-[0.7rem] font-medium uppercase tracking-wider text-muted-foreground">
            {new Date(b.startsAt).toLocaleString('en-US', { month: 'short' })}
          </span>
          <span className="font-heading text-2xl font-semibold leading-none">{new Date(b.startsAt).getDate()}</span>
        </div>
        <div className="min-w-0 flex-1 sm:hidden">
          <p className="font-semibold">{b.serviceName}</p>
          <StatusBadge status={b.status} className="mt-1" />
        </div>
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="hidden items-center gap-3 sm:flex">
          <p className="font-heading text-lg font-semibold">{b.serviceName}</p>
          <StatusBadge status={b.status} />
        </div>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <CalendarDays className="size-4 shrink-0" />
          {dateLong(b.startsAt)} · {timeRange(b.startsAt, b.endsAt)}
        </p>
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="size-4 shrink-0" />
          <span className="truncate">{b.address}</span>
        </p>
      </div>
      <div className="flex items-center justify-between gap-4 border-t pt-3 text-sm sm:block sm:border-0 sm:pt-0 sm:text-right">
        <p className="text-muted-foreground">{pianoLabels[b.pianoType]}</p>
        <p>
          {money(b.depositCents)} <span className="text-muted-foreground">deposit</span>
        </p>
        {!past && (
          <p className="flex items-center gap-1 text-xs text-muted-foreground sm:justify-end">
            <Clock className="size-3" /> {relative(b.startsAt)}
          </p>
        )}
      </div>
    </article>
  )
}

function EmptyState({ upcoming }: { upcoming: boolean }) {
  return (
    <div className="rounded-2xl border border-dashed p-12 text-center">
      <CalendarPlus className="mx-auto size-10 text-muted-foreground" />
      <p className="mt-3 font-medium">{upcoming ? 'No upcoming visits' : 'No past visits yet'}</p>
      {upcoming && (
        <>
          <p className="mt-1 text-sm text-muted-foreground">Your next tuning is just a few clicks away.</p>
          <Button asChild variant="brass" className="mt-5" size="lg">
            <Link to="/book">Book a visit</Link>
          </Button>
        </>
      )}
    </div>
  )
}

function BookingsList() {
  const [params] = useSearchParams()
  const paidId = Number(params.get('paid')) || undefined
  const cancelled = params.has('cancelled')

  const [timedOut, setTimedOut] = useState(false)
  useEffect(() => {
    if (!paidId) return
    const t = setTimeout(() => setTimedOut(true), POLL_LIMIT_MS)
    return () => clearTimeout(t)
  }, [paidId])

  const { data, isPending, isError, refetch } = useMyBookings({
    refetchInterval: (query) => {
      const done = query.state.data?.find((b) => b.id === paidId)?.status === 'CONFIRMED'
      return paidId && !done && !timedOut ? POLL_MS : false
    },
  })
  const paidBooking = data?.find((b) => b.id === paidId)
  const polling = !!paidId && paidBooking?.status !== 'CONFIRMED' && !timedOut

  const { upcoming, past } = useMemo(() => {
    const now = Date.now()
    const all = data ?? []
    const isUpcoming = (b: Booking) =>
      (b.status === 'CONFIRMED' || b.status === 'PENDING_PAYMENT') && new Date(b.endsAt).getTime() >= now
    return {
      // API returns newest first; show the soonest upcoming visit first
      upcoming: all.filter(isUpcoming).reverse(),
      past: all.filter((b) => !isUpcoming(b)),
    }
  }, [data])

  return (
    <>
      {paidId && <PaymentBanner booking={paidBooking} polling={polling} />}
      {cancelled && <CancelledBanner />}

      {isPending ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
        </div>
      ) : isError ? (
        <div className="rounded-2xl border p-8 text-center">
          <p className="text-muted-foreground">We couldn&apos;t load your bookings.</p>
          <Button variant="outline" className="mt-4" onClick={() => refetch()}>Try again</Button>
        </div>
      ) : (
        <Tabs defaultValue="upcoming">
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
            <TabsTrigger value="past">Past ({past.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="upcoming" className="mt-5 space-y-3">
            {upcoming.length ? upcoming.map((b) => <BookingCard key={b.id} b={b} />) : <EmptyState upcoming />}
          </TabsContent>
          <TabsContent value="past" className="mt-5 space-y-3">
            {past.length ? past.map((b) => <BookingCard key={b.id} b={b} />) : <EmptyState upcoming={false} />}
          </TabsContent>
        </Tabs>
      )}
    </>
  )
}

export default function MyBookings() {
  return (
    <PageContainer>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-brass">Account</p>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">My bookings</h1>
        </div>
        <Button asChild variant="brass" size="lg">
          <Link to="/book">
            <CalendarPlus /> New booking
          </Link>
        </Button>
      </div>
      <RequireAuth>{() => <BookingsList />}</RequireAuth>
    </PageContainer>
  )
}
