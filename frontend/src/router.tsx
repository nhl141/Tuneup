import { createBrowserRouter } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import Landing from '@/pages/Landing'
import NotFound from '@/pages/NotFound'

const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({ Component: (await load()).default })

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: '/', element: <Landing /> },
      { path: '/book', lazy: page(() => import('@/pages/book/BookPage')) },
      { path: '/bookings', lazy: page(() => import('@/pages/MyBookings')) },
      { path: '/admin', lazy: page(() => import('@/pages/admin/AdminDashboard')) },
      { path: '*', element: <NotFound /> },
    ],
  },
])
