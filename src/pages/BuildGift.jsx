import { useEffect, useState } from 'react'
import { GiftBuilderProvider, useGiftBuilder } from '../context/GiftBuilderContext.jsx'
import { CatalogProvider, useCatalog } from '../context/CatalogContext.jsx'
import Stepper from '../components/builder/Stepper.jsx'
import BoxStep from '../components/builder/BoxStep.jsx'
import ProductStep from '../components/builder/ProductStep.jsx'
import CardStep from '../components/builder/CardStep.jsx'
import ConfirmStep from '../components/builder/ConfirmStep.jsx'
import BuilderToast from '../components/builder/BuilderToast.jsx'
import ResizeBanner from '../components/builder/ResizeBanner.jsx'
import OrderFlow from '../components/builder/seal/OrderFlow.jsx'

// sessionStorage: id del último pedido sellado. Así, si el usuario recarga o sale y vuelve,
// ve su boleta en vez de un armador vacío (y no se crea un pedido nuevo).
const ORDER_KEY = 'elora-placed-order'
const readPlaced = () => {
  try { return sessionStorage.getItem(ORDER_KEY) } catch { return null }
}
const writePlaced = (id) => {
  try { id ? sessionStorage.setItem(ORDER_KEY, id) : sessionStorage.removeItem(ORDER_KEY) } catch { /* almacenamiento bloqueado */ }
}

// Los Provider envuelven solo esta página: el estado del regalo no le
// importa al resto del sitio. Como se guarda en sessionStorage, no se
// pierde si el usuario sale al Inicio y vuelve.
export default function BuildGift() {
  return (
    <CatalogProvider>
      <CatalogGate>
        <GiftBuilderProvider>
          <Builder />
        </GiftBuilderProvider>
      </CatalogGate>
    </CatalogProvider>
  )
}

// Hasta que lleguen los precios y las reglas de Supabase no se muestra el armador
function CatalogGate({ children }) {
  const { loading, error, retry, rules } = useCatalog()
  if (!loading && !error && rules) return children

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 pt-28 text-center">
      {error ? (
        <>
          <p className="eyebrow">Algo salió mal</p>
          <p className="mt-4 text-base leading-relaxed text-muted">{error}</p>
          <button type="button" onClick={retry} className="btn-primary mt-6">Reintentar</button>
        </>
      ) : (
        <p className="eyebrow animate-pulse" aria-busy="true">Preparando tu atelier…</p>
      )}
    </main>
  )
}

function Builder() {
  const { step, sealing, reset } = useGiftBuilder()
  const [placedId, setPlacedId] = useState(readPlaced)

  // Al cambiar de paso, volvemos arriba para ver el nuevo encabezado
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step, sealing, placedId])

  // El pedido ya está guardado en la base de datos: recordamos su id y vaciamos el borrador
  const onPlaced = (id) => {
    writePlaced(id)
    setPlacedId(id)
    reset()
  }

  // "Armar otro cofre": olvidamos el pedido anterior y volvemos al paso 1
  const onNew = () => {
    writePlaced(null)
    setPlacedId(null)
  }

  const flowing = sealing || Boolean(placedId)

  return (
    <main className="mx-auto max-w-7xl px-5 pt-28 pb-20 sm:px-8 lg:px-24">
      {flowing ? (
        <OrderFlow orderId={placedId} onPlaced={onPlaced} onNew={onNew} />
      ) : (
        <>
          <Stepper />
          {/* key={step} hace que cada paso entre con la animación fade-up */}
          <div key={step} className="mt-12 animate-fade-up">
            {step === 0 ? (<><ResizeBanner /><BoxStep /></>)
              : step === 1 ? <ProductStep />
              : step === 2 ? <CardStep />
              : <ConfirmStep />}
          </div>
        </>
      )}
      <BuilderToast />
    </main>
  )
}
