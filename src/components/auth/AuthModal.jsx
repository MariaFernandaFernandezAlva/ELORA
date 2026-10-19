import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Loader2, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { isSupabaseConfigured } from '../../lib/supabase.js'

// Reglas de validación: nombre de 2+ letras, celular peruano de 9 dígitos que empieza en 9
const validate = ({ fullName, phone }) => {
  const errors = {}
  if (fullName.trim().length < 2) errors.fullName = 'Cuéntanos cómo te llamas (mínimo 2 letras).'
  if (!/^9\d{8}$/.test(phone)) errors.phone = 'Ingresa un celular válido de 9 dígitos que empiece con 9.'
  return errors
}

export default function AuthModal() {
  const { authOpen, closeAuth, register } = useAuth()
  const [form, setForm] = useState({ fullName: '', phone: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const firstInput = useRef(null)

  // Al abrir: bloquea el scroll de fondo, enfoca el primer campo y escucha Escape
  useEffect(() => {
    if (!authOpen) return
    document.body.style.overflow = 'hidden'
    const t = setTimeout(() => firstInput.current?.focus(), 150)
    const onKey = (e) => { if (e.key === 'Escape') closeAuth() }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      clearTimeout(t)
      document.removeEventListener('keydown', onKey)
    }
  }, [authOpen, closeAuth])

  if (!authOpen) return null

  const onChange = (e) => {
    const { name, value } = e.target
    // En teléfono solo dejamos números y máximo 9
    const clean = name === 'phone' ? value.replace(/\D/g, '').slice(0, 9) : value
    setForm((f) => ({ ...f, [name]: clean }))
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) return

    setSubmitting(true)
    setServerError('')
    try {
      await register({ fullName: form.fullName, phone: `+51${form.phone}` })
      setForm({ fullName: '', phone: '' })
    } catch (err) {
      console.error(err)
      setServerError('No pudimos crear tu cuenta. Inténtalo nuevamente en unos segundos.')
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass = (hasError) =>
    `w-full rounded-md border bg-white px-4 py-3 text-sm text-ink outline-none transition-all placeholder:text-muted/50 focus:ring-4 ${
      hasError ? 'border-red-300 focus:ring-red-100' : 'border-secondary/35 focus:border-secondary focus:ring-blush'
    }`

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      {/* Fondo oscuro: click = cerrar */}
      <div onClick={closeAuth} className="absolute inset-0 animate-fade-in bg-ink/45 backdrop-blur-sm" style={{ animationDuration: '0.3s' }} />

      <div className="relative w-full max-w-md animate-modal-in overflow-hidden rounded-2xl bg-neutral shadow-2xl shadow-primary/20">
        {/* Franja decorativa superior con la paleta */}
        <div className="h-1 bg-gradient-to-r from-primary via-secondary to-tertiary" />

        <button onClick={closeAuth} aria-label="Cerrar" className="absolute top-5 right-5 grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-blush hover:text-primary">
          <X className="size-4" />
        </button>

        <div className="px-8 pt-9 pb-8 sm:px-10">
          <p className="eyebrow flex items-center gap-3"><span className="h-px w-6 bg-tertiary" /> Bienvenida a Élora</p>
          <h2 id="auth-title" className="mt-4 text-3xl leading-tight text-primary">
            Antes de diseñar, <em className="text-tertiary">conozcámonos</em>.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Solo necesitamos tu nombre y un celular para coordinar cada detalle de tu cofre por WhatsApp.
          </p>

          <form onSubmit={onSubmit} noValidate className="mt-7 space-y-5">
            <div>
              <label htmlFor="fullName" className="mb-1.5 block text-xs font-semibold text-ink">Nombre completo o apodo</label>
              <input
                ref={firstInput} id="fullName" name="fullName" autoComplete="name"
                value={form.fullName} onChange={onChange} placeholder="Ej. Valentina Ríos"
                className={inputClass(errors.fullName)} aria-invalid={Boolean(errors.fullName)}
              />
              {errors.fullName && <p className="mt-1.5 text-xs text-red-600">{errors.fullName}</p>}
            </div>

            <div>
              <label htmlFor="phone" className="mb-1.5 block text-xs font-semibold text-ink">Celular</label>
              <div className="flex">
                <span className="grid place-items-center rounded-l-md border border-r-0 border-secondary/35 bg-blush/60 px-3.5 text-sm text-muted">+51</span>
                <input
                  id="phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national"
                  value={form.phone} onChange={onChange} placeholder="987 654 321"
                  className={`${inputClass(errors.phone)} rounded-l-none`} aria-invalid={Boolean(errors.phone)}
                />
              </div>
              {errors.phone && <p className="mt-1.5 text-xs text-red-600">{errors.phone}</p>}
            </div>

            {serverError && <p className="rounded-md bg-red-50 px-4 py-3 text-xs text-red-700">{serverError}</p>}

            <button type="submit" disabled={submitting} className="btn-primary w-full justify-center">
              {submitting ? <><Loader2 className="size-4 animate-spin" /> Creando tu cuenta…</> : <>Continuar <ArrowRight className="size-4" /></>}
            </button>
          </form>

          <p className="mt-5 text-center text-[11px] leading-relaxed text-muted/80">
            Tus datos solo se usan para coordinar tus pedidos.
            {!isSupabaseConfigured && <span className="mt-1 block text-tertiary">Modo demo: configura Supabase en el archivo .env</span>}
          </p>
        </div>
      </div>
    </div>
  )
}
