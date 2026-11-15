import { format, formatDistanceToNowStrict } from 'date-fns'
import type { BookingStatus, PianoType } from './types'

export const money = (cents: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100)

export const duration = (minutes: number) => {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (!h) return `${m} min`
  return m ? `${h} hr ${m} min` : `${h} hr`
}

export const dateLong = (iso: string | Date) => format(new Date(iso), 'EEEE, MMMM d, yyyy')
export const dateShort = (iso: string | Date) => format(new Date(iso), 'EEE, MMM d')
export const time = (iso: string | Date) => format(new Date(iso), 'h:mm a')
export const timeRange = (start: string | Date, end: string | Date) => `${time(start)} – ${time(end)}`
export const relative = (iso: string | Date) => formatDistanceToNowStrict(new Date(iso), { addSuffix: true })

export const pianoLabels: Record<PianoType, string> = {
  SPINET: 'Spinet',
  UPRIGHT: 'Upright',
  BABY_GRAND: 'Baby grand',
  GRAND: 'Grand',
}

export const statusLabels: Record<BookingStatus, string> = {
  PENDING_PAYMENT: 'Awaiting payment',
  CONFIRMED: 'Confirmed',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
}

export const statusStyles: Record<BookingStatus, string> = {
  PENDING_PAYMENT:
    'bg-amber-100 text-amber-900 ring-amber-600/20 dark:bg-amber-400/15 dark:text-amber-200 dark:ring-amber-400/25',
  CONFIRMED:
    'bg-emerald-100 text-emerald-900 ring-emerald-600/20 dark:bg-emerald-400/15 dark:text-emerald-200 dark:ring-emerald-400/25',
  COMPLETED:
    'bg-slate-100 text-slate-800 ring-slate-500/20 dark:bg-slate-400/15 dark:text-slate-200 dark:ring-slate-400/25',
  CANCELLED:
    'bg-rose-50 text-rose-800 ring-rose-600/15 dark:bg-rose-400/10 dark:text-rose-200 dark:ring-rose-400/20',
}
