import { FC } from 'react'
import { Outlet, Navigate } from 'react-router-dom'

interface ProtectedRouteProps {
  isAuthenticated: boolean
}

const ProtectedRoute: FC<ProtectedRouteProps> = ({ isAuthenticated }) => {
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
