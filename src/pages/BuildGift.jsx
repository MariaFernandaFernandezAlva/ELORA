import { useEffect } from 'react'
import { GiftBuilderProvider, useGiftBuilder } from '../context/GiftBuilderContext.jsx'
import Stepper from '../components/builder/Stepper.jsx'
import BoxStep from '../components/builder/BoxStep.jsx'
import StepPlaceholder from '../components/builder/StepPlaceholder.jsx'
import ProductStep from '../components/builder/ProductStep.jsx'
import CardStep from '../components/builder/CardStep.jsx'
import BuilderToast from '../components/builder/BuilderToast.jsx'
import ResizeBanner from '../components/builder/ResizeBanner.jsx'

// El Provider envuelve solo esta página: el estado del regalo no le
// importa al resto del sitio. Como se guarda en sessionStorage, no se
// pierde si el usuario sale al Inicio y vuelve.
export default function BuildGift() {
  return (
    <GiftBuilderProvider>
      <Builder />
    </GiftBuilderProvider>
  )
}

function Builder() {
  const { step } = useGiftBuilder()

  // Al cambiar de paso, volvemos arriba para ver el nuevo encabezado
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step])

  return (
    <main className="mx-auto max-w-7xl px-5 pt-28 pb-20 sm:px-8 lg:px-24">
      <Stepper />
      {/* key={step} hace que cada paso entre con la animación fade-up */}
      <div key={step} className="mt-12 animate-fade-up">
        {step === 0 ? (<><ResizeBanner /><BoxStep /></>)
          : step === 1 ? <ProductStep />
          : step === 2 ? <CardStep />
          : <StepPlaceholder />}
      </div>
      <BuilderToast />
    </main>
  )
}
