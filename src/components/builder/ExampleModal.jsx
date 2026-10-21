import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { RotateCcw, X } from "lucide-react";
import ExampleScene, { getItemDelays } from "./art/ExampleScene.jsx";
import { getColor, getDesign } from "../../data/boxes.js";

export default function ExampleModal({ box, custom, onClose }) {
  const [playKey, setPlayKey] = useState(0);
  const closeRef = useRef(null);

  // Al abrir: bloquear scroll de fondo, enfocar "cerrar" y escuchar Escape
  useEffect(() => {
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const color = getColor(custom.color);
  const design = getDesign(custom.design);
  const delays = getItemDelays(box.example.items.length);

  return createPortal(
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="example-title"
    >
      {/* Fondo: clic = cerrar */}
      <div
        onClick={onClose}
        className="fixed inset-0 animate-fade-in bg-ink/45 backdrop-blur-sm"
        style={{ animationDuration: "0.3s" }}
      />

      <div className="relative my-8 w-full max-w-5xl animate-modal-in rounded-2xl bg-neutral p-4 shadow-2xl shadow-primary/20 sm:p-7">
        {/* Cabecera: título y botón cerrar */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="example-title"
              className="text-lg sm:text-2xl text-primary sm:text-[28px]"
            >
              {box.name} · Ejemplo armado
            </h2>
            <p className="mt-1 text-[10px] sm:text-xs text-muted">
              {color.name} · {design.name}
            </p>
          </div>
          <button
            ref={closeRef}
            onClick={onClose}
            aria-label="Cerrar"
            className="grid size-8 shrink-0 place-items-center rounded-full border border-secondary/40 text-muted transition-colors hover:bg-blush hover:text-primary"
          >
            <X className="size-4" />
          </button>
        </div>
        {/*Contenido */}
        <div className="grid grid-cols-1 lg:gap-6 lg:pt-1 sm:grid-cols-[1fr_300px] sm:gap-8">
          {/* Escenario de la animación */}
          <div className="relative mt-5 aspect-340/280 overflow-hidden rounded-xl bg-linear-to-b from-white via-neutral to-blush/60">
            <ExampleScene
              key={playKey}
              box={box}
              color={color.hex}
              design={design.id}
            />
            <button
              onClick={() => setPlayKey((k) => k + 1)}
              className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-[11px] font-medium text-ink shadow-sm backdrop-blur transition-colors hover:text-primary"
            >
              <RotateCcw className="size-3" /> Ver de nuevo
            </button>
          </div>
          {/* Leyenda: cada chip aparece al mismo tiempo que cae su objeto */}
          <div className="lg:px-5">
            {/* Leyenda: cada chip aparece al mismo tiempo que cae su objeto */}
            <p className="mt-5 text-xs sm:text-sm leading-relaxed text-muted">
              {box.example.text}
            </p>
            <ol key={`legend-${playKey}`} className="mt-4 flex flex-row flex-wrap gap-1">
              {box.example.items.map((item, i) => (
                <li
                  key={`${item.art}-${i}`}
                  className="inline-flex animate-fade-up items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[10px] sm:text-xs text-ink shadow-sm"
                  style={{ animationDelay: `${delays[i] + 0.4}s` }}
                >
                  <span className="grid size-5 place-items-center rounded-full bg-primary font-display font-black text-[10px] text-white">
                    {i + 1}
                  </span>
                  {item.label}
                </li>
              ))}
            </ol>
          </div>
        </div>
        {/*Pie de página */}
        <div className="my-4 h-px bg-secondary/25" />
        <p className="text-[10px] sm:text-xs text-muted/80">
          Composición referencial. Los productos del ejemplo no están
          incluidos en la inversión base.
        </p>
      </div>
    </div>,
    document.body,
  );
}
