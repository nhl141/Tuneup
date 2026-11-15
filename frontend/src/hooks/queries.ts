import { useMutation, useQuery, useQueryClient, type UseQueryOptions } from '@tanstack/react-query'
import { ApiError, api, signOutRequest } from '@/lib/api'
import type { Booking, CheckoutResponse, CreateBookingRequest, Me, Service } from '@/lib/types'

export const keys = {
  me: ['me'] as const,
  services: ['services'] as const,
  myBookings: ['bookings', 'mine'] as const,
  adminBookings: ['bookings', 'admin'] as const,
}

/** Current user, or null when signed out (the backend answers 401). */
export function useMe() {
  return useQuery({
    queryKey: keys.me,
    queryFn: async (): Promise<Me | null> => {
      try {
        return await api.get<Me>('/api/me')
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) return null
        throw e
      }
    },
    staleTime: 5 * 60_000,
    retry: false,
  })
}

export function useServices() {
  return useQuery({
    queryKey: keys.services,
    queryFn: () => api.get<Service[]>('/api/services'),
    staleTime: 10 * 60_000,
  })
}

export function useMyBookings(options: Pick<UseQueryOptions<Booking[]>, 'enabled' | 'refetchInterval'> = {}) {
  return useQuery({
    queryKey: keys.myBookings,
    queryFn: () => api.get<Booking[]>('/api/bookings/mine'),
    ...options,
  })
}

export function useAdminBookings(enabled = true) {
  return useQuery({
    queryKey: keys.adminBookings,
    queryFn: () => api.get<Booking[]>('/api/admin/bookings'),
    enabled,
  })
}

export function useCreateBooking() {
  return useMutation({
    mutationFn: (req: CreateBookingRequest) => api.post<CheckoutResponse>('/api/bookings', req),
  })
}

/** Admin status change with an optimistic update of the bookings table. */
export function useAdminAction(action: 'complete' | 'cancel') {
  const qc = useQueryClient()
  const nextStatus = action === 'complete' ? 'COMPLETED' : 'CANCELLED'
  return useMutation({
    mutationFn: (id: number) => api.post<Booking>(`/api/admin/bookings/${id}/${action}`),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: keys.adminBookings })
      const previous = qc.getQueryData<Booking[]>(keys.adminBookings)
      qc.setQueryData<Booking[]>(keys.adminBookings, (list) =>
        list?.map((b) => (b.id === id ? { ...b, status: nextStatus } : b)),
      )
      return { previous }
    },
    onError: (_e, _id, ctx) => {
      if (ctx?.previous) qc.setQueryData(keys.adminBookings, ctx.previous)
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['bookings'] }),
  })
}

export function useSignOut() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: signOutRequest,
    onSettled: () => {
      qc.setQueryData(keys.me, null)
      qc.removeQueries({ queryKey: ['bookings'] })
    },
  })
}
