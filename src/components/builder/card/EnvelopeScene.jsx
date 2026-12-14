import WaxSeal from './WaxSeal.jsx'

// La carta entra al sobre, se cierra la solapa y cae el sello (tiempos en index.css).
// Capas de atrás hacia adelante: fondo del sobre → carta → bolsillo → solapa → sello.
// El estado "normal" de cada pieza es el FINAL (sobre cerrado); así, quien tiene las
// animaciones desactivadas ve directamente el sobre sellado.
export default function EnvelopeScene({ to, scriptClass, seal }) {
  return (
    <div
      role="img"
      aria-label={`Carta guardada en su sobre con sello ${seal.name}`}
      className="relative mx-auto h-80 w-full max-w-80"
    >
      <div className="absolute inset-x-0 bottom-3 h-48">
        {/* Fondo del sobre */}
        <div className="absolute inset-0 rounded-lg bg-[#dccdbd] shadow-[0_14px_30px_rgba(74,30,45,0.18)]" />

        {/* La carta que se desliza hacia dentro */}
        <div className="env-letter absolute inset-x-4 top-4 z-10 h-40 rounded-md border border-secondary/20 bg-neutral p-4 shadow-md">
          <div className="text-lg">
            <p className={`truncate ${scriptClass}`}>Para: {to || 'Nombre'}</p>
          </div>
          {[100, 92, 96, 60].map((w, i) => (
            <span key={i} className="mt-3 block h-px bg-primary/20" style={{ width: `${w}%` }} />
          ))}
        </div>

        {/* Bolsillo delantero: clip-path recorta el rectángulo con la "V" del sobre */}
        <div className="absolute inset-0 z-20 rounded-lg bg-[#efe5da] [clip-path:polygon(0_0,50%_52%,100%_0,100%_100%,0_100%)]" />
        <div className="absolute inset-0 z-20 rounded-lg bg-[#e8dccd] [clip-path:polygon(0_100%,50%_46%,100%_100%)]" />

        {/* Solapa: gira sobre su borde superior */}
        <div className="env-flap absolute inset-x-0 top-0 z-30 h-28 drop-shadow-[0_3px_3px_rgba(74,30,45,0.18)]">
          <div className="h-full rounded-t-lg bg-[#f4ece3] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
        </div>

        <div className="absolute inset-x-0 top-20 z-40 flex justify-center">
          <span className="env-seal">
            <WaxSeal seal={seal} className="size-16" />
          </span>
        </div>
      </div>
    </div>
  )
}
