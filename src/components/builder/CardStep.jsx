import { useState } from 'react'
import { CircleCheck, Lightbulb, Sprout, WandSparkles } from 'lucide-react'
import { useGiftBuilder } from '../../context/GiftBuilderContext.jsx'
import { MESSAGE_MAX, MOTIVES, NAME_MAX, SCRIPTS, SEALS, getMotive, getSeal, isCardComplete } from '../../data/card.js'
import CardPreview from './card/CardPreview.jsx'
import WaxSeal from './card/WaxSeal.jsx'
import ItemsBar from './products/ItemsBar.jsx'

const INPUT =
  'mt-2 w-full rounded-lg border border-transparent bg-sand px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted/60 focus:border-secondary focus:bg-white'
const LABEL = 'text-[11px] font-semibold uppercase tracking-widest text-muted'

// Paso 3 "Personaliza": opciones a la izquierda, carta en vivo a la derecha.
export default function CardStep() {
  const { card, setCard } = useGiftBuilder()
  const motive = getMotive(card.motive)
  // Cuántas veces se ha sellado el sobre (0 = carta abierta). No se guarda: es solo visual.
  const [sealRun, setSealRun] = useState(0)

  // Cualquier cambio en la carta la vuelve a mostrar abierta
  const edit = (patch) => {
    setCard(patch)
    setSealRun(0)
  }
  // Elegir un sello (aunque sea el mismo) repite la animación del sobre
  const chooseSeal = (seal) => {
    setCard({ seal })
    setSealRun((n) => n + 1)
  }

  return (
    <section>
      <header className="max-w-2xl">
        <p className="eyebrow flex items-center gap-3"><span className="h-px w-8 bg-tertiary" /> Paso 3 · La nota de autor</p>
        <h1 className="mt-4 text-4xl leading-[1.12] text-ink sm:text-5xl">Dedicatoria &amp; Personalización</h1>
        <p className="mt-4 text-base leading-relaxed text-muted">
          Transmite lo que sientes en papel de algodón, con tinta caligráfica y un sello de lacre de taller.
        </p>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start">
        {/* Columna izquierda: las 4 secciones */}
        <div className="min-w-0 space-y-6">
          <Block letter="A" title="Motivo & emoción principal" note="Impreso en encabezado">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3" role="group" aria-label="Motivo">
              {MOTIVES.map((m) => {
                const active = m.id === card.motive
                const Icon = m.icon
                return (
                  <Option key={m.id} active={active} onClick={() => edit({ motive: m.id })}>
                    <Icon className={`size-4 ${active ? 'text-tertiary' : 'text-primary/70'}`} />
                    <span className="mt-3 text-[13px] font-semibold">{m.name}</span>
                    <span className={`text-xs ${active ? 'text-secondary' : 'text-muted'}`}>{m.hint}</span>
                  </Option>
                )
              })}
            </div>
          </Block>

          <Block letter="B" title="Papelería fina & caligrafía" note="Algodón 300 g">
            <div className="grid gap-3 sm:grid-cols-3" role="group" aria-label="Caligrafía">
              {SCRIPTS.map((s) => {
                const active = s.id === card.script
                return (
                  <Option key={s.id} active={active} onClick={() => edit({ script: s.id })}>
                    <span className={`text-[10px] font-bold uppercase tracking-widest ${active ? 'text-tertiary' : 'text-muted'}`}>{s.tag}</span>
                    {/* !text-current: en el botón la muestra toma el color del botón, no el de la tinta */}
                    <span className="my-1 text-lg">
                      <span className={`text-current! [text-shadow:none]! ${s.className}`}>{s.name}</span>
                    </span>
                    <span className={`text-xs leading-relaxed ${active ? 'text-secondary' : 'text-muted'}`}>{s.hint}</span>
                  </Option>
                )
              })}
            </div>
          </Block>

          <Block letter="C" title="El mensaje personalizado" note={<><Lightbulb className="size-3.5" /> Inspiración de atelier</>}>
            <div className="rounded-xl bg-sand p-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#7a6420]">
                Sugerencias para {motive.name.toLowerCase()}
              </p>
              {/* key: al cambiar de motivo las sugerencias entran de nuevo */}
              <div key={motive.id} className="mt-3 flex flex-col items-start gap-2 animate-fade-up">
                {motive.suggestions.map((text) => (
                  <button
                    key={text}
                    type="button"
                    onClick={() => edit({ message: text })}
                    aria-pressed={card.message === text}
                    className="rounded-2xl bg-white px-4 py-2 text-left text-xs leading-relaxed text-ink transition hover:bg-blush aria-pressed:bg-blush aria-pressed:text-primary"
                  >
                    “{text}”
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className={LABEL}>
                Para (destinatario) *
                <input type="text" value={card.to} maxLength={NAME_MAX} required autoComplete="off"
                  placeholder="Nombre de quien la recibe" onChange={(e) => edit({ to: e.target.value })}
                  className={`${INPUT} font-normal normal-case tracking-normal`} />
              </label>
              <label className={LABEL}>
                De parte de (firma) *
                <input type="text" value={card.from} maxLength={NAME_MAX} required autoComplete="off"
                  placeholder="Tu nombre" onChange={(e) => edit({ from: e.target.value })}
                  className={`${INPUT} font-normal normal-case tracking-normal`} />
              </label>
            </div>

            <div className="mt-4 flex items-baseline justify-between gap-3">
              <label htmlFor="card-message" className={LABEL}>Cuerpo de la dedicatoria *</label>
              <span className="text-xs text-muted">{card.message.length} / {MESSAGE_MAX} caracteres</span>
            </div>
            <textarea id="card-message" value={card.message} maxLength={MESSAGE_MAX} rows={6} required
              placeholder="Escribe tu mensaje o elige una sugerencia y edítala a tu gusto."
              onChange={(e) => edit({ message: e.target.value })}
              className={`${INPUT} resize-none text-base leading-relaxed italic`} />
            <p className="mt-2 flex items-center gap-2 text-[11px] font-semibold text-[#7a6420]">
              <WandSparkles className="size-3.5" /> Caligrafiada a mano en nuestro atelier
            </p>
          </Block>

          <Block letter="D" title="Sello de cera & lacre botánico" note="Cortesía de la casa">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" role="group" aria-label="Sello">
              {SEALS.map((s) => {
                const active = s.id === card.seal
                return (
                  <Option key={s.id} active={active} onClick={() => chooseSeal(s.id)} center>
                    <WaxSeal seal={s} className={`size-12 ${active ? 'ring-2 ring-tertiary' : ''}`} />
                    <span className="mt-3 text-[13px] font-semibold">{s.name}</span>
                    <span className={`text-xs ${active ? 'text-secondary' : 'text-muted'}`}>{s.hint}</span>
                  </Option>
                )
              })}
            </div>
            <p className="mt-4 flex items-center gap-2 rounded-xl bg-sand p-3 text-xs text-ink">
              <Sprout className="size-4 shrink-0 text-tertiary" />
              <span>Inserción de brote seco en el sello: <strong>ramita de paniculata silvestre</strong></span>
            </p>
          </Block>
        </div>

        {/* Columna derecha. sticky (no fixed): acompaña el scroll pero solo dentro de esta grilla.
            Solo en escritorio; en móvil queda debajo del formulario.
            El max-h evita que en pantallas bajas la carta quede tapada por la barra inferior. */}
        <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100dvh-13rem)] lg:overflow-y-auto lg:rounded-2xl">
          <CardPreview card={card} sealRun={sealRun} onOpen={() => setSealRun(0)} />
        </aside>
      </div>

      <ItemsBar nextLabel="Continuar al paso 4: Entrega del regalo" incomplete={!isCardComplete(card)} compact>
        <CardThumb />
      </ItemsBar>
    </section>
  )
}

// Miniatura para la barra inferior: solo la figura, con el sello al centro
function CardThumb() {
  const { card } = useGiftBuilder()
  const seal = getSeal(card.seal)

  return (
    <div
      role="img"
      aria-label={`Tu carta con sello ${seal.name}`}
      className="grid h-11 w-16 shrink-0 place-items-center rounded-md border border-secondary/30 bg-neutral shadow-sm"
    >
      <WaxSeal seal={seal} className="size-7" />
    </div>
  )
}

// Tarjeta blanca de cada sección (A, B, C, D)
function Block({ letter, title, note, children }) {
  return (
    <div className="card p-5">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-3 text-xl text-ink">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-blush font-sans text-[11px] font-bold text-primary">{letter}</span>
          {title}
        </h2>
        <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#7a6420]">{note}</span>
      </header>
      {children}
    </div>
  )
}

// Botón seleccionable que usan motivo, caligrafía y sello
function Option({ active, onClick, center = false, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`relative flex flex-col rounded-xl p-4 transition ${center ? 'items-center text-center' : 'items-start text-left'} ${
        active ? 'bg-primary text-white shadow-md shadow-primary/20' : 'bg-sand text-ink hover:bg-blush'
      }`}
    >
      {active && <CircleCheck className="absolute top-3 right-3 size-4" />}
      {children}
    </button>
  )
}
