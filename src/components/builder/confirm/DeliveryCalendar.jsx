import { useState } from 'react'
import { CalendarCheck, CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react'
import { useCatalog } from '../../../context/CatalogContext.jsx'
import { dateLimits, formatLongDate, isDateAvailable, isHighDemand, toISO } from '../../../data/delivery.js'

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const monthStart = (d) => new Date(d.getFullYear(), d.getMonth(), 1)

// Calendario de un mes (la semana empieza en lunes). value y onChange usan "AAAA-MM-DD".
export default function DeliveryCalendar({ value, onChange }) {
  const { rules } = useCatalog()
  const { min, max } = dateLimits(rules)
  const selected = isDateAvailable(value, rules) ? value : null
  const [month, setMonth] = useState(() => monthStart(selected ? new Date(`${selected}T00:00:00`) : min))

  const year = month.getFullYear()
  const m = month.getMonth()
  const offset = (month.getDay() + 6) % 7 // getDay(): 0 = domingo
  const weeks = Math.ceil((offset + new Date(year, m + 1, 0).getDate()) / 7)
  // Incluye los días del mes anterior y siguiente para completar las semanas
  const days = Array.from({ length: weeks * 7 }, (_, i) => new Date(year, m, i - offset + 1))
  const title = new Intl.DateTimeFormat('es-PE', { month: 'long' }).format(month)

  return (
    <div className="rounded-xl bg-sand p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2.5 font-display text-xl text-ink" aria-live="polite">
          <CalendarDays className="size-5 text-primary" />
          <span className="capitalize">{title} {year}</span>
        </p>
        <div className="flex gap-2">
          <Arrow label="Mes anterior" disabled={month <= monthStart(min)} onClick={() => setMonth(new Date(year, m - 1, 1))}>
            <ChevronLeft className="size-4" />
          </Arrow>
          <Arrow label="Mes siguiente" disabled={month >= monthStart(max)} onClick={() => setMonth(new Date(year, m + 1, 1))}>
            <ChevronRight className="size-4" />
          </Arrow>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((d) => (
          <span key={d} className="pb-2 text-[10px] font-bold uppercase tracking-widest text-muted">{d}</span>
        ))}
        {days.map((d) => {
          const iso = toISO(d)
          const outside = d.getMonth() !== m
          const available = !outside && isDateAvailable(iso, rules)
          const active = !outside && iso === selected
          return (
            <button
              key={iso}
              type="button"
              disabled={!available}
              aria-pressed={active}
              aria-label={formatLongDate(iso)}
              onClick={() => onChange(iso)}
              className={`flex h-12 flex-col items-center justify-center rounded-xl text-sm transition ${
                active
                  ? 'bg-primary font-semibold text-white ring-2 ring-tertiary'
                  : available ? 'text-ink hover:bg-blush' : 'text-muted/40'
              }`}
            >
              {d.getDate()}
              {active ? (
                <span className="text-[9px] font-bold uppercase text-tertiary">Elegido</span>
              ) : available && isHighDemand(d, rules) ? (
                <span className="text-[9px] font-semibold leading-none text-[#7a6420]">Alta demanda</span>
              ) : null}
            </button>
          )
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white/70 px-4 py-3">
        <p className="flex items-center gap-2 text-xs text-ink">
          <CalendarCheck className="size-4 text-[#7a6420]" />
          {selected ? <span>Fecha fijada: <strong>{formatLongDate(selected)}</strong></span> : 'Elige un día en el calendario.'}
        </p>
        {selected && (
          <span className="rounded-full bg-tertiary/30 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5c4a12]">
            Corte fresco confirmado
          </span>
        )}
      </div>
    </div>
  )
}

function Arrow({ label, disabled, onClick, children }) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick}
      className="grid size-8 place-items-center rounded-full bg-white text-ink transition hover:bg-blush disabled:opacity-40">
      {children}
    </button>
  )
}
