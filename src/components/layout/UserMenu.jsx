import { useEffect, useRef, useState } from 'react'
import { LogOut, Phone, User, Mail } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'

// Primeras letras del nombre: "Valentina Ríos" → "VR", "Vale" → "V"
function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0][0].toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

// Muestra el teléfono como "+51 987 654 321"
function formatPhone(phone = '') {
  const digits = phone.replace(/\D/g, '').slice(-9)
  return `+51 ${digits.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3')}`
}

export default function UserMenu() {
  const { profile, isLoggedIn, openAuth, signOut, loading } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  // Cierra el menú al hacer click fuera o presionar Escape
  useEffect(() => {
    if (!open) return
    const onClick = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (loading) return <div className="size-10 animate-pulse rounded-full bg-blush" />

  // SIN sesión: ícono de usuario que abre el registro
  if (!isLoggedIn) {
    return (
      <button
        onClick={() => openAuth()}
        aria-label="Registrarse"
        className="grid size-10 place-items-center rounded-full border border-secondary/40 bg-blush/70 text-primary transition-all duration-300 hover:scale-105 hover:border-secondary"
      >
        <User className="size-4" strokeWidth={1.6} />
      </button>
    )
  }

  // CON sesión: iniciales + menú desplegable con los datos
  const initials = getInitials(profile.full_name)
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Mi cuenta"
        aria-expanded={open}
        className="grid size-10 animate-[modal-in_0.4s_ease_both] place-items-center rounded-full bg-primary font-display text-sm text-white ring-2 ring-tertiary/0 transition-all duration-300 hover:ring-tertiary/60"
      >
        {initials}
      </button>

      {open && (
        <div className="card absolute top-14 right-0 w-64 animate-modal-in p-5">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary font-display text-white">{initials}</span>
            <div className="min-w-0">
              <p className="truncate font-medium text-ink">{profile.full_name}</p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Cuenta Élora</p>
            </div>
          </div>
          <div className="my-4 h-px bg-secondary/25" />
          <p className="mb-2.5 flex items-center gap-2.5 truncate text-sm text-muted">
  <Mail className="size-3.5 shrink-0 text-tertiary" /> <span className="truncate">{profile.email}</span>
</p>
          <p className="flex items-center gap-2.5 text-sm text-muted">
            <Phone className="size-3.5 text-tertiary" /> {formatPhone(profile.phone)}
          </p>          
          <button
            onClick={() => { setOpen(false); signOut() }}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border border-secondary/40 py-2.5 text-sm text-ink transition-colors hover:bg-blush"
          >
            <LogOut className="size-3.5" /> Cerrar sesión
          </button>
        </div>
      )}
    </div>
  )
}
