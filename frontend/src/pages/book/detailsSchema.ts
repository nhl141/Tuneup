import { z } from 'zod'

// Mirrors CreateBookingRequest validation on the server
export const detailsSchema = z.object({
  address: z.string().trim().min(5, 'Please enter the full street address').max(500, 'Keep the address under 500 characters'),
  pianoType: z.enum(['SPINET', 'UPRIGHT', 'BABY_GRAND', 'GRAND']),
  pianoNotes: z.string().max(1000, 'Keep notes under 1000 characters'),
})
export type DetailsValues = z.infer<typeof detailsSchema>
