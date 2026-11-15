import { addMinutes, format, isAfter, isSameDay, parse, setHours, setMinutes, startOfDay } from 'date-fns'
import { useCallback, useEffect, useState } from 'react'
import type { PianoType, Service } from '@/lib/types'

export interface BookingDraft {
  step: number
  serviceId?: number
  /** yyyy-MM-dd */
  date?: string
  /** HH:mm (24h) */
  time?: string
  address: string
  pianoType: PianoType
  pianoNotes: string
}

const KEY = 'tuneup.bookingDraft'
const empty: BookingDraft = { step: 0, address: '', pianoType: 'UPRIGHT', pianoNotes: '' }

function load(): BookingDraft {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? { ...empty, ...JSON.parse(raw) } : empty
  } catch {
    return empty
  }
}

/** Draft survives the Google sign-in round-trip and page refreshes. */
export function useBookingDraft() {
  const [draft, setDraft] = useState<BookingDraft>(load)
  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(draft))
    } catch {
      // storage unavailable: draft just won't persist
    }
  }, [draft])
  const update = useCallback((patch: Partial<BookingDraft>) => setDraft((d) => ({ ...d, ...patch })), [])
  const reset = useCallback(() => setDraft(empty), [])
  return { draft, update, reset }
}

export function clearBookingDraft() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // ignore
  }
}

// ---- Time slots ----
// No availability API yet: offer working-hours slots and let the server reject clashes (409).
export const DAY_START_HOUR = 9
export const DAY_END_HOUR = 18
export const SLOT_STEP_MIN = 30
export const MIN_LEAD_MINUTES = 120
export const BOOKING_WINDOW_DAYS = 90

export function slotsFor(day: Date, service: Service | undefined, now = new Date()): string[] {
  const slots: string[] = []
  const dur = service?.durationMinutes ?? 60
  const earliest = addMinutes(now, MIN_LEAD_MINUTES)
  const close = setHours(startOfDay(day), DAY_END_HOUR)
  for (let t = setHours(startOfDay(day), DAY_START_HOUR); !isAfter(addMinutes(t, dur), close); t = addMinutes(t, SLOT_STEP_MIN)) {
    if (isSameDay(day, now) && !isAfter(t, earliest)) continue
    slots.push(format(t, 'HH:mm'))
  }
  return slots
}

export function toDate(date: string, time = '00:00'): Date {
  const [h, m] = time.split(':').map(Number)
  return setMinutes(setHours(parse(date, 'yyyy-MM-dd', new Date()), h!), m!)
}
