import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../useAuth'

export function RequireAuth() {
  const { user } = useAuth()
  const location = useLocation()

  if (user === null) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: { pathname: location.pathname } }}
      />
    )
  }

  return <Outlet />
}

export function RequireGuest() {
  const { user } = useAuth()
  const location = useLocation()
  const state = location.state as { from?: { pathname?: string } } | null
  const destination = state?.from?.pathname ?? '/'

  return user === null ? (
    <Outlet />
  ) : (
    <Navigate to={destination.startsWith('/') ? destination : '/'} replace />
  )
}
