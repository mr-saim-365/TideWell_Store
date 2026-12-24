import { useEffect } from 'react'
import clsx from 'clsx'
import { X, CheckCircle2, AlertTriangle, Inbox } from 'lucide-react'
import { useShop } from '../store'

// Tidewell wordmark: a wave over a horizon line.
export function Logo({ light = false, sub }) {
  return (
    <span className={clsx('inline-flex items-center gap-2', light ? 'text-white' : 'text-ink')}>
      <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden><circle cx="16" cy="16" r="15" fill={light ? '#FAF7F2' : '#2B1D14'} /><path d="M6 17c2.5-2.6 5-2.6 7.5 0s5 2.6 7.5 0 4-2.4 5-1.2" fill="none" stroke={light ? '#2B1D14' : '#FAF7F2'} strokeWidth="2.2" strokeLinecap="round" /><path d="M8 22h16" stroke="#C9974F" strokeWidth="2.2" strokeLinecap="round" /></svg>
      <span className="flex flex-col leading-none"><span className="font-display text-[20px] font-semibold tracking-[0.14em]">TIDEWELL</span>{sub && <span className={clsx('mt-0.5 text-[10px] font-semibold uppercase tracking-[0.22em]', light ? 'text-white/60' : 'text-slate')}>{sub}</span>}</span>
    </span>
  )
}

const TONES = { grey: 'bg-mist text-slate', ink: 'bg-ink text-white', green: 'bg-ok/10 text-ok', amber: 'bg-warn/10 text-warn', red: 'bg-bad/10 text-bad', wine: 'bg-wine-light text-wine', blue: 'bg-info/10 text-info' }
export const Badge = ({ tone = 'grey', children, className, dot }) => <span className={clsx('inline-flex items-center gap-1.5 rounded-md px-2 h-6 text-xs font-semibold whitespace-nowrap', TONES[tone], className)}>{dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}{children}</span>

export function Modal({ open, onClose, title, children, wide, footer }) {
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-ink/50 animate-fade" onClick={onClose} />
      <div className={clsx('relative flex w-full max-h-[92vh] flex-col rounded-t-2xl sm:rounded-2xl bg-paper shadow-float animate-pop', wide ? 'sm:max-w-3xl' : 'sm:max-w-lg')}>
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4"><h2 className="font-sans text-lg font-semibold">{title}</h2><button className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close"><X className="h-5 w-5" /></button></div>
        <div className="overflow-y-auto p-5">{children}</div>
        {footer && <div className="border-t border-line px-5 py-3">{footer}</div>}
      </div>
    </div>
  )
}

// Right-hand split drawer used across the staff systems.
export function SidePanel({ open, onClose, title, kicker, children, footer, wide }) {
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', k)
    return () => document.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-ink/40 animate-fade" onClick={onClose} />
      <aside className={clsx('absolute inset-y-0 right-0 flex w-full flex-col bg-page shadow-float animate-[slidein_.25s_ease]', wide ? 'sm:w-[720px]' : 'sm:w-[540px]')}>
        <header className="flex items-start justify-between gap-3 border-b border-line bg-paper px-5 py-4">
          <div className="min-w-0">{kicker && <p className="text-xs font-semibold text-wine">{kicker}</p>}<h2 className="truncate font-sans text-xl font-semibold">{title}</h2></div>
          <button onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl hover:bg-mist" aria-label="Close"><X className="h-5 w-5" /></button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && <footer className="border-t border-line bg-paper px-5 py-3">{footer}</footer>}
      </aside>
    </div>
  )
}

export function Toasts() {
  const toasts = useShop((s) => s.toasts)
  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[90] flex w-[min(92vw,460px)] flex-col gap-2" aria-live="polite">
      {toasts.map((t) => <div key={t.id} className="flex items-start gap-2.5 rounded-xl bg-ink px-4 py-3 text-[15px] text-white shadow-float animate-rise">{t.tone === 'warn' ? <AlertTriangle className="h-5 w-5 text-rose shrink-0" /> : <CheckCircle2 className="h-5 w-5 text-rose shrink-0" />}<span>{t.text}</span></div>)}
    </div>
  )
}

export function Field({ label, id, error, hint, children, optional, className }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label">{label}{optional && <span className="font-normal text-slate"> (optional)</span>}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-slate">{hint}</p>}
      {error && <p className="mt-1 text-sm text-bad" role="alert">{error}</p>}
    </div>
  )
}

export function Segmented({ value, onChange, options, label, size = 'md', className }) {
  return (
    <div role="radiogroup" aria-label={label} className={clsx('grid gap-2', className)} style={{ gridTemplateColumns: `repeat(${Math.min(options.length, 4)}, minmax(0, 1fr))` }}>
      {options.map((o) => {
        const on = String(o.value) === String(value)
        return (
          <button key={String(o.value)} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.value)}
            className={clsx('rounded-xl border text-left transition-all', size === 'sm' ? 'px-3 py-2' : 'px-3.5 py-2.5', on ? 'border-wine bg-wine-light/60 ring-1 ring-wine' : 'border-line bg-paper hover:border-ink/30')}>
            <span className="block text-[15px] font-semibold leading-tight">{o.label}</span>
            {o.hint && <span className="mt-0.5 block text-xs leading-snug text-slate">{o.hint}</span>}
          </button>
        )
      })}
    </div>
  )
}

// Compact pill tabs (filters, view switches).
export function Pills({ value, onChange, options, label, className }) {
  return (
    <div role="tablist" aria-label={label} className={clsx('inline-flex flex-wrap gap-1 rounded-xl bg-mist p-1', className)}>
      {options.map((o) => {
        const v = typeof o === 'string' ? o : o.value, l = typeof o === 'string' ? o : o.label
        const on = v === value
        return <button key={v} role="tab" aria-selected={on} onClick={() => onChange(v)} className={clsx('rounded-lg px-3 h-8 text-sm font-semibold transition-colors', on ? 'bg-paper text-ink shadow-sm' : 'text-slate hover:text-ink')}>{l}{o.count != null && <span className={clsx('ml-1.5 text-xs', on ? 'text-wine' : 'text-slate')}>{o.count}</span>}</button>
      })}
    </div>
  )
}

export function Stat({ label, value, sub, tone, icon: I }) {
  return (
    <div className="card p-4">
      <p className="flex items-center gap-2 text-sm text-slate">{I && <I className={clsx('h-4 w-4', tone === 'bad' ? 'text-bad' : tone === 'warn' ? 'text-warn' : 'text-wine')} />}{label}</p>
      <p className={clsx('mt-1 font-display text-[26px] font-semibold leading-tight num', tone === 'bad' && 'text-bad', tone === 'warn' && 'text-warn')}>{value}</p>
      {sub && <p className="mt-0.5 text-xs text-slate">{sub}</p>}
    </div>
  )
}

export function Bar({ value, tone = 'wine', className, height = 8 }) {
  const color = { wine: 'bg-wine', green: 'bg-ok', amber: 'bg-warn', red: 'bg-bad', ink: 'bg-ink', rose: 'bg-rose' }[tone]
  return <div className={clsx('w-full overflow-hidden rounded-full bg-line', className)} style={{ height }}><div className={clsx('h-full rounded-full transition-[width] duration-500', color)} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>
}

export function Empty({ title, text, icon: I = Inbox, children }) {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-line px-6 py-12 text-center">
      <I className="h-8 w-8 text-slate/70" />
      <p className="mt-3 font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-slate">{text}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}

export const Initials = ({ name, size = 32, tone = '#C9974F', dark }) => <span className={clsx('inline-grid shrink-0 place-items-center rounded-lg font-bold', dark ? 'text-white' : 'text-ink')} style={{ width: size, height: size, background: tone, fontSize: size * 0.38 }} aria-hidden>{name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>

export const fmtDate = (d, opts = { day: 'numeric', month: 'short' }) => (d ? new Date(d.length === 10 ? `${d}T00:00:00` : d).toLocaleDateString('en-GB', opts) : '—')
export const fmtDateTime = (d) => (d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—')
export const fmtAgo = (d) => { const m = Math.round((Date.now() - new Date(d)) / 60e3); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago` }
