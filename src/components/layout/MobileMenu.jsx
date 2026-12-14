import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

// Menú del header para pantallas pequeñas (en md o más se ven los links normales).
// onLinkClick es el mismo del Navbar: si el link es privado y no hay sesión, abre el registro.
export default function MobileMenu({ links, onLinkClick }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  // Cierra al tocar fuera o presionar Escape
  useEffect(() => {
    if (!open) return
    const onPointer = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref} className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
        aria-expanded={open}
        className="grid size-10 place-items-center rounded-full border border-secondary/40 bg-white/70 text-primary"
      >
        {open ? <X className="size-4" /> : <Menu className="size-4" />}
      </button>

      {/* Se posiciona respecto al header, por eso ocupa casi todo el ancho */}
      {open && (
        <ul className="card absolute inset-x-4 top-full animate-modal-in p-2">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.to === '/'}
                onClick={(e) => { setOpen(false); onLinkClick(e, link) }}
                className={({ isActive }) =>
                  `block rounded-xl px-4 py-3 text-sm ${isActive ? 'bg-blush font-semibold text-primary' : 'text-ink'}`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
