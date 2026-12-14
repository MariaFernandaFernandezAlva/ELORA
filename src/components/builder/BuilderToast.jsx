import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useGiftBuilder } from '../../context/GiftBuilderContext.jsx'
import { InfoIcon, XIcon } from './products/icons.jsx'

// Textos de cada aviso. Son funciones porque algunos usan datos del aviso (ranuras, máximo).
const MESSAGES = {
  'use-resize': () => ({
    title: 'Tu cofre ya tiene productos',
    body: 'Para cambiar de caja usa el botón «Cambiar tamaño» del visualizador. Así revisamos que todo lo que elegiste siga entrando.',
  }),
  'box-full': () => ({
    title: 'Tu cofre está completo',
    body: 'Quita un producto o pasa a una caja más grande con «Cambiar tamaño».',
  }),
  'need-items': () => ({
    title: 'Tu cofre está vacío',
    body: 'Añade al menos un producto para continuar.',
  }),
  'need-card': () => ({
    title: 'A tu carta le faltan datos',
    body: 'Completa para quién es, de parte de quién y el mensaje para continuar.',
  }),
  'need-delivery': () => ({
    title: 'Faltan datos de entrega',
    body: 'Revisa los campos marcados para sellar tu pedido.',
  }),
  'order-ready': () => ({
    title: 'Tus datos están completos',
    body: 'El armado del pedido y el envío por WhatsApp estarán disponibles pronto.',
  }),
  'box-too-small': (n) => ({
    title: 'Esa caja es muy pequeña',
    body: `Tienes ${n.slots} productos y esa caja admite ${n.max}. Si la quieres, vuelve al paso 2 y quita ${n.slots - n.max}.`,
  }),
}

const DURATION = 5000 // milisegundos que el aviso queda visible

// Aviso flotante a la derecha. Lee "notice" del contexto, así cualquier acción puede dispararlo.
export default function BuilderToast() {
  const { notice, dismissNotice } = useGiftBuilder()

  // Se cierra solo. Como "notice" incluye la hora (at), repetir la acción reinicia el tiempo.
  useEffect(() => {
    if (!notice) return
    const t = setTimeout(dismissNotice, DURATION)
    return () => clearTimeout(t)
  }, [notice, dismissNotice])

  const msg = notice ? MESSAGES[notice.kind]?.(notice) : null

  return createPortal(
    // El contenedor siempre existe (aria-live) para que los lectores de pantalla anuncien el aviso
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-24 right-4 left-4 z-60 flex justify-end sm:left-auto sm:right-6"
    >
      {msg && (
        <div
          key={notice.at}
          role="status"
          className="card pointer-events-auto flex w-full max-w-sm gap-3 border-l-4 border-tertiary p-4 animate-modal-in"
        >
          <InfoIcon className="mt-0.5 h-5 w-5 shrink-0 text-tertiary" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-ink">{msg.title}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted">{msg.body}</p>
          </div>
          <button
            type="button"
            onClick={dismissNotice}
            aria-label="Cerrar aviso"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-sand hover:text-ink"
          >
            <XIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>,
    document.body
  )
}