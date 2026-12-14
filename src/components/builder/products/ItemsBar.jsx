import { useState } from "react";
import { ArrowRight, ChevronUp, ChevronDown } from "lucide-react";
import BoxIllustration from "../art/BoxIllustration.jsx";
import { useGiftBuilder } from "../../../context/GiftBuilderContext.jsx";
import { formatPrice } from "../../../data/boxes.js";
import ProductImage from "./ProductImage.jsx";

// La usan el paso 2 y el 3:
// - nextLabel:  texto del botón
// - incomplete: se ve atenuado (al hacer clic, el contexto explica qué falta)
// - children:   contenido extra junto al cofre (en el paso 3, la miniatura de la carta)
// - compact:    solo las figuras, sin el texto del cofre (paso 3)
export default function ItemsBar({
  nextLabel,
  incomplete = false,
  compact = false,
  children,
}) {
  const { items, selection, summary, next } = useGiftBuilder();
  const { box, color, design } = selection;

  // Estado para controlar si la lista de "los demás productos" está abierta
  const [isOpen, setIsOpen] = useState(false);

  const empty = summary.slots === 0;
  const firstItem = items.length > 0 ? items[0] : null;
  const hasMoreItems = items.length > 1;

  return (
    <div className="sticky bottom-4 z-20 mt-10">
      <div className="flex flex-col gap-4 rounded-2xl border border-secondary/20 bg-white/95 px-5 py-3.5 shadow-[0_12px_40px_rgba(74,30,45,0.12)] backdrop-blur lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 flex-wrap items-center gap-x-1 gap-y-3">
          <div className="flex min-w-0 items-center gap-3">
            {/* Contenedor relativo para poder posicionar la lista flotante */}
            <div className="relative flex shrink-0 items-center">
              <BoxIllustration
                shape={box.shape}
                color={color.hex}
                design={design.id}
                label=""
                className="h-11 w-14 shrink-0"
              />

              {!empty && firstItem && (
                <div className="ml-2 flex items-center">
                  {/* Botón que muestra el 1er ítem y la flecha */}
                  <button
                    type="button"
                    onClick={() => setIsOpen(!isOpen)}
                    disabled={!hasMoreItems}
                    className="group flex items-center gap-1 rounded-full bg-white/60 pr-1.5 transition-colors hover:bg-secondary/10 disabled:hover:bg-transparent"
                  >
                    <div className="h-10 w-10 overflow-hidden rounded-full shadow-sm">
                      <ProductImage
                        product={firstItem.product}
                        letterClass="text-base"
                      />
                    </div>

                    {hasMoreItems && (
                      <div className="text-secondary/70 group-hover:text-secondary">
                        {isOpen ? (
                          <ChevronDown className="size-4" />
                        ) : (
                          <ChevronUp className="size-4" />
                        )}
                      </div>
                    )}
                  </button>

                  {/* Lista flotante con los "demás ítems" (Renderizada hacia arriba) */}
                  {isOpen && hasMoreItems && (
                    <div className="absolute bottom-full left-10 mb-3 w-60 rounded-xl border border-secondary/10 bg-white p-3 shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
                      <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-wider text-muted">
                        Otros productos en tu cofre
                      </p>
                      <ul className="flex max-h-48 flex-col gap-2 overflow-y-auto pr-1 custom-scrollbar">
                        {/* Usamos slice(1) para mostrar solo a partir del segundo ítem */}
                        {items.slice(1).map((it) => (
                          <li
                            key={it.id || it.product.id}
                            className="flex items-center gap-3 rounded-lg bg-secondary/5 p-1.5"
                          >
                            <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full ring-1 ring-white">
                              <ProductImage
                                product={it.product}
                                letterClass="text-xs"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-ink">
                                {it.product.name}
                              </p>
                            </div>
                            <div className="px-1 text-xs font-bold text-muted">
                              x{it.qty}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {!compact && (
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                  Tu cofre · {summary.slots} de {summary.capacity} ranuras
                </p>
                <p className="truncate font-display text-lg text-ink">
                  {box.name}{" "}
                  <span className="font-sans text-sm text-muted">
                    ({formatPrice(summary.total)})
                  </span>
                </p>
              </div>
            )}
          </div>
          {children}
        </div>

        <button
          type="button"
          onClick={next}
          aria-disabled={empty || incomplete}
          className="btn-primary shrink-0 justify-center rounded-full text-xs uppercase tracking-[0.12em] aria-disabled:opacity-60 aria-disabled:hover:translate-y-0 aria-disabled:hover:shadow-none"
        >
          {nextLabel} <ArrowRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
