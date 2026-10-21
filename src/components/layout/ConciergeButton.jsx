import { MessagesSquare } from 'lucide-react'
import { WHATSAPP_URL } from '../../data/content.js'
import { useLocation } from 'react-router-dom'

// Botón flotante "Concierge en vivo" (abajo a la derecha) que abre WhatsApp
export default function ConciergeButton() {
  const { pathname } = useLocation()
  if (pathname.startsWith('/arma-tu-regalo')) return null

  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noreferrer"
      className="fixed right-5 bottom-5 z-30 flex animate-fade-up items-center gap-3 rounded-full bg-primary py-2.5 pr-5 pl-4 text-white shadow-xl shadow-primary/25 transition-all duration-300 [animation-delay:1.2s] hover:-translate-y-1 hover:bg-primary-hover"
    >
      <MessagesSquare className="size-5 text-tertiary" strokeWidth={1.8} />
      <span className="leading-tight">
        <span className="block text-[9px] font-bold uppercase tracking-[0.14em]">Concierge en vivo</span>
        <span className="block text-xs text-secondary">Asesoría directa</span>
      </span>
    </a>
  )
}
