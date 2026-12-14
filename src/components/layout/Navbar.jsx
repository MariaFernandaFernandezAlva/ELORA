import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import UserMenu from './UserMenu.jsx'
import MobileMenu from './MobileMenu.jsx'

const LINKS = [
  { to: '/', label: 'Inicio', private: false },
  { to: '/arma-tu-regalo', label: 'Arma tu regalo', private: true },
  { to: '/historial', label: 'Historial de pedidos', private: true },
]

export default function Navbar() {
  const { isLoggedIn, openAuth } = useAuth()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)

  // Cuando el usuario baja más de 40px, el nav gana fondo y sombra
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Si el link es privado y no hay sesión, abrimos el registro en vez de navegar
  const handleClick = (e, link) => {
    if (link.private && !isLoggedIn) {
      e.preventDefault()
      openAuth(link.to)
    }
  }

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled ? 'bg-neutral/85 shadow-[0_1px_0_rgba(74,30,45,0.06)] backdrop-blur-md' : 'bg-transparent'
      }`}
    >
      <nav className={`mx-auto flex max-w-7xl items-center justify-between px-5 transition-all duration-500 sm:px-8 lg:px-24 ${scrolled ? 'py-3' : 'py-6'}`}>
        {/* Logo */}
        <Link to="/" className="group leading-none">
          <span className="block font-display text-2xl tracking-[0.18em] text-primary sm:text-[28px]">ÉLORA</span>
          <span className="mt-1 block text-[9px] font-medium uppercase tracking-[0.32em] text-muted">El arte de regalar</span>
        </Link>

        {/* Navegación (en móvil se usa MobileMenu) */}
        <ul className="hidden items-center gap-10 md:flex">
          {LINKS.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.to === '/'}
                onClick={(e) => handleClick(e, link)}
                className={({ isActive }) =>
                  `relative py-2 text-sm transition-colors duration-300 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-tertiary after:transition-transform after:duration-300 ${
                    isActive ? 'font-medium text-primary after:scale-x-100' : 'text-muted hover:text-primary after:scale-x-0 hover:after:scale-x-100'
                  }`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* key: al cambiar de página, los menús se cierran solos */}
        <div className="flex items-center gap-3">
          <UserMenu key={`user-${pathname}`} />
          <MobileMenu key={`menu-${pathname}`} links={LINKS} onLinkClick={handleClick} />
        </div>
      </nav>
    </header>
  )
}
