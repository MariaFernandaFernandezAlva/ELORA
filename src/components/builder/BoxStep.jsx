import { useState } from 'react'
import BoxCard from './BoxCard.jsx'
import ExampleModal from './ExampleModal.jsx'
import SelectionBar from './SelectionBar.jsx'
import { useGiftBuilder } from '../../context/GiftBuilderContext.jsx'
import { useCatalog } from '../../context/CatalogContext.jsx'

// Paso 1 completo: encabezado + 3 tarjetas + barra inferior + modal
export default function BoxStep() {
  const { boxId, custom, selection, selectBox, customize, next, canUseBox } = useGiftBuilder()
  const [previewId, setPreviewId] = useState(null) // id de la caja cuyo ejemplo está abierto
  const { boxes, getBox } = useCatalog()
  const previewBox = getBox(previewId)

  return (
    <section>
      <header className="max-w-2xl">
        <p className="eyebrow flex items-center gap-3"><span className="h-px w-8 bg-tertiary" /> Paso 01 · El comienzo de algo especial</p>
        <h1 className="mt-4 text-4xl leading-[1.12] text-primary sm:text-5xl">
          Un gran regalo empieza<br className="hidden sm:block" /> con la caja perfecta.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          Elige el tamaño que mejor acompañe tus detalles.<br />Nosotros ponemos la elegancia; tú, la intención.
        </p>
      </header>

      {/* pt-4 deja espacio para la etiqueta "La más elegida" que sobresale */}
      <div className="mt-10 grid gap-6 pt-4 md:grid-cols-2 lg:grid-cols-3">
        {boxes.map((box, i) => (
          <div key={box.id} className="flex animate-fade-up" style={{ animationDelay: `${i * 110}ms` }}>
            <BoxCard
              box={box}
              locked={!canUseBox(box.id)}
              custom={custom[box.id]}
              selected={box.id === boxId}
              onSelect={() => selectBox(box.id)}
              onCustomize={(patch) => customize(box.id, patch)}
              onPreview={() => setPreviewId(box.id)}
            />
          </div>
        ))}
      </div>

      <SelectionBar selection={selection} onContinue={next} />

      {previewBox && (
        <ExampleModal box={previewBox} custom={custom[previewBox.id]} onClose={() => setPreviewId(null)} />
      )}
    </section>
  )
}
