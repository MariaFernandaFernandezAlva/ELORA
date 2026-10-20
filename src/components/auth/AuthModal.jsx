import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Eye, EyeOff, Loader2, MailCheck, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import { isSupabaseConfigured } from '../../lib/supabase.js'

const EMPTY = { fullName: '', phone: '', email: '', password: '' }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Validación antes de enviar. En login solo se revisan correo y contraseña.
function validate(form, mode) {
  const e = {}
  if (mode === 'register') {
    if (form.fullName.trim().length < 2) e.fullName = 'Cuéntanos cómo te llamas (mínimo 2 letras).'
    if (!/^9\d{8}$/.test(form.phone)) e.phone = 'Ingresa un celular de 9 dígitos que empiece con 9.'
  }
  if (!EMAIL_RE.test(form.email.trim())) e.email = 'Ingresa un correo válido.'
  if (form.password.length < 6) e.password = 'La contraseña debe tener al menos 6 caracteres.'
  return e
}

// Traduce los códigos de error de Supabase a mensajes en español
function friendlyError(err) {
  switch (err?.code) {
    case 'user_already_exists': return 'Este correo ya tiene una cuenta. Inicia sesión.'
    case 'invalid_credentials': return 'Correo o contraseña incorrectos.'
    case 'email_not_confirmed': return 'Aún no confirmas tu correo. Revisa tu bandeja de entrada.'
    case 'weak_password': return 'La contraseña es muy débil. Prueba con una más larga.'
    case 'over_email_send_rate_limit': return 'Se enviaron demasiados correos. Espera unos minutos.'
    default: return 'No pudimos completar la acción. Inténtalo nuevamente.'
  }
}

// Va FUERA del componente: si se define dentro, React lo recrea en cada tecla
// y el input pierde el foco mientras escribes.
function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-ink">{label}</label>
      {children}
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  )
}

export default function AuthModal() {
  const { authOpen, closeAuth, authMode: mode, setAuthMode, register, login } = useAuth()
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [sentTo, setSentTo] = useState('') // correo al que se envió la confirmación
  const firstInput = useRef(null)

  // Al abrir: bloquea scroll, enfoca el primer campo, escucha Escape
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
  }, [authOpen, closeAuth, mode])

  // Al cerrar, limpiamos todo para que la próxima vez abra limpio
  useEffect(() => {
    if (!authOpen) { setForm(EMPTY); setErrors({}); setServerError(''); setSentTo('') }
  }, [authOpen])

  if (!authOpen) return null

  const switchMode = (m) => { setAuthMode(m); setErrors({}); setServerError('') }

  const onChange = (e) => {
    const { name, value } = e.target
    const clean = name === 'phone' ? value.replace(/\D/g, '').slice(0, 9) : value
    setForm((f) => ({ ...f, [name]: clean }))
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const found = validate(form, mode)
    setErrors(found)
    if (Object.keys(found).length) return

    setSubmitting(true)
    setServerError('')
    const email = form.email.trim().toLowerCase()
    try {
      if (mode === 'register') {
        const res = await register({ fullName: form.fullName, phone: `+51${form.phone}`, email, password: form.password })
        if (res.needsConfirmation) setSentTo(email)
      } else {
        await login({ email, password: form.password })
      }
    } catch (err) {
      console.error(err)
      setServerError(friendlyError(err))
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass = (hasError) =>
    `w-full rounded-md border bg-white px-4 py-3 text-sm text-ink outline-none transition-all placeholder:text-muted/50 focus:ring-4 ${
      hasError ? 'border-red-300 focus:ring-red-100' : 'border-secondary/35 focus:border-secondary focus:ring-blush'
    }`

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <div onClick={closeAuth} className="fixed inset-0 animate-fade-in bg-ink/45 backdrop-blur-sm" style={{ animationDuration: '0.3s' }} />

      <div className="relative my-8 w-full max-w-md animate-modal-in overflow-hidden rounded-2xl bg-neutral shadow-2xl shadow-primary/20">
        <div className="h-1 bg-linear-to-r from-primary via-secondary to-tertiary" />
        <button onClick={closeAuth} aria-label="Cerrar" className="absolute top-5 right-5 grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-blush hover:text-primary">
          <X className="size-4" />
        </button>

        {/* Estado: se envió el correo de confirmación */}
        {sentTo ? (
          <div className="px-8 py-12 text-center sm:px-10">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-blush text-primary"><MailCheck className="size-6" strokeWidth={1.6} /></span>
            <h2 className="mt-6 text-3xl text-primary">Revisa tu correo</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Enviamos un enlace de confirmación a <strong className="text-ink">{sentTo}</strong>. Ábrelo y volverás a Élora con tu sesión iniciada.
            </p>
            <button onClick={() => { setSentTo(''); switchMode('login') }} className="mt-7 text-sm font-medium text-primary underline-offset-4 hover:underline">
              Ya confirmé, iniciar sesión
            </button>
          </div>
        ) : (
          <div className="px-8 pt-9 pb-8 sm:px-10">
            <p className="eyebrow flex items-center gap-3"><span className="h-px w-6 bg-tertiary" /> Bienvenida a Élora</p>
            <h2 id="auth-title" className="mt-4 text-3xl leading-tight text-primary">
              {mode === 'register'
                ? <>Antes de diseñar, <em className="text-tertiary">conozcámonos</em>.</>
                : <>Qué gusto <em className="text-tertiary">verte</em> de nuevo.</>}
            </h2>

            {/* Pestañas Registrarme / Iniciar sesión */}
            <div className="mt-6 grid grid-cols-2 rounded-lg bg-sand p-1 text-sm">
              {[['register', 'Crear cuenta'], ['login', 'Iniciar sesión']].map(([m, label]) => (
                <button
                  key={m} type="button" onClick={() => switchMode(m)}
                  className={`rounded-md py-2 transition-all duration-300 ${mode === m ? 'bg-white font-medium text-primary shadow-sm' : 'text-muted hover:text-primary'}`}
                >
                  {label}
                </button>
              ))}
            </div>

            <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
              {mode === 'register' && (
                <>
                  <Field id="fullName" label="Nombre completo o apodo" error={errors.fullName}>
                    <input ref={firstInput} id="fullName" name="fullName" autoComplete="name" value={form.fullName} onChange={onChange} placeholder="Ej. Valentina Ríos" className={inputClass(errors.fullName)} />
                  </Field>
                  <Field id="phone" label="Celular" error={errors.phone}>
                    <div className="flex">
                      <span className="grid place-items-center rounded-l-md border border-r-0 border-secondary/35 bg-blush/60 px-3.5 text-sm text-muted">+51</span>
                      <input id="phone" name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" value={form.phone} onChange={onChange} placeholder="987 654 321" className={`${inputClass(errors.phone)} rounded-l-none`} />
                    </div>
                  </Field>
                </>
              )}

              <Field id="email" label="Correo electrónico" error={errors.email}>
                <input ref={mode === 'login' ? firstInput : undefined} id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} placeholder="tucorreo@ejemplo.com" className={inputClass(errors.email)} />
              </Field>

              <Field id="password" label="Contraseña" error={errors.password}>
                <div className="relative">
                  <input
                    id="password" name="password" type={showPass ? 'text' : 'password'}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    value={form.password} onChange={onChange} placeholder="Mínimo 6 caracteres"
                    className={`${inputClass(errors.password)} pr-11`}
                  />
                  <button type="button" onClick={() => setShowPass((v) => !v)} aria-label={showPass ? 'Ocultar contraseña' : 'Mostrar contraseña'} className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-primary">
                    {showPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </Field>

              {serverError && <p className="rounded-md bg-red-50 px-4 py-3 text-xs text-red-700">{serverError}</p>}

              <button type="submit" disabled={submitting} className="btn-primary mt-6! w-full justify-center">
                {submitting
                  ? <><Loader2 className="size-4 animate-spin" /> Un momento…</>
                  : <>{mode === 'register' ? 'Crear mi cuenta' : 'Entrar'} <ArrowRight className="size-4" /></>}
              </button>
            </form>

            <p className="mt-5 text-center text-[11px] leading-relaxed text-muted/80">
              Tus datos solo se usan para coordinar tus pedidos.
              {!isSupabaseConfigured && <span className="mt-1 block text-tertiary">Modo demo: configura Supabase en el archivo .env</span>}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}