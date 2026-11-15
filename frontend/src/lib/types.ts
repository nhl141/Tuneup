// Mirrors the Spring Boot DTOs (catalog/ServiceResponse, user/MeController.MeResponse, booking/dto/*)

export type PianoType = 'SPINET' | 'UPRIGHT' | 'BABY_GRAND' | 'GRAND'
export type BookingStatus = 'PENDING_PAYMENT' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'

export interface Service {
  id: number
  name: string
  description: string
  priceCents: number
  depositCents: number
  durationMinutes: number
}

export interface Me {
  email: string
  name: string
  admin: boolean
}

export interface Booking {
  id: number
  serviceName: string
  startsAt: string
  endsAt: string
  address: string
  pianoType: PianoType
  status: BookingStatus
  depositCents: number
  customerEmail: string
}

export interface CreateBookingRequest {
  serviceId: number
  startsAt: string
  address: string
  pianoType: PianoType
  pianoNotes?: string
}

export interface CheckoutResponse {
  bookingId: number
  checkoutUrl: string
}
