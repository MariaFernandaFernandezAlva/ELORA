import { useEffect } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

// Protege rutas privadas. Cubre el caso en que alguien escribe la URL directamente
// (ej. /arma-tu-regalo) sin estar registrado: lo devuelve al inicio y abre el panel.
export default function ProtectedRoute({ children }) {
  const { isLoggedIn, loading, openAuth } = useAuth()
  const { pathname } = useLocation()

  useEffect(() => {
    if (!loading && !isLoggedIn) openAuth(pathname)
  }, [loading, isLoggedIn, openAuth, pathname])

  if (loading) return <div className="min-h-screen" />
  if (!isLoggedIn) return <Navigate to="/" replace />
  return children
}
