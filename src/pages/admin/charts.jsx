import { useRef, useState } from 'react'
import clsx from 'clsx'

// Chart colours validated for colour-blind separation and contrast on white (copper, blue).
export const SERIES = ['#B8641E', '#2E7DAF']
const nice = (max) => { if (max <= 0) return 1; const p = 10 ** Math.floor(Math.log10(max)); const n = max / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p }

// Single-series daily line with crosshair tooltip.
export function LineChart({ data, format = (v) => v, label, height = 220 }) {
  const ref = useRef(null)
  const [hover, setHover] = useState(null)
  const W = 720, H = height, L = 52, R = 12, T = 12, B = 28
  const max = nice(Math.max(...data.map((d) => d.value)) * 1.1)
  const x = (i) => L + (i / Math.max(1, data.length - 1)) * (W - L - R)
  const y = (v) => T + (1 - v / max) * (H - T - B)
  const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join('')
  const area = `${path}L${x(data.length - 1)},${y(0)}L${x(0)},${y(0)}Z`
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max)
  const every = Math.ceil(data.length / 7)
  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * W
    const i = Math.round(((px - L) / (W - L - R)) * (data.length - 1))
    setHover(Math.max(0, Math.min(data.length - 1, i)))
  }
  const h = hover != null ? data[hover] : null
  return (
    <div className="relative">
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="w-full touch-none" role="img" aria-label={label} onPointerMove={move} onPointerLeave={() => setHover(null)}>
        {ticks.map((t) => <g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#EDE5DA" /><text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#7A6758">{format(t, true)}</text></g>)}
        {data.map((d, i) => (i % every === 0 || i === data.length - 1) && <text key={d.label} x={x(i)} y={H - 8} textAnchor={i === data.length - 1 ? 'end' : i === 0 ? 'start' : 'middle'} fontSize="11" fill="#7A6758">{d.label}</text>)}
        <path d={area} fill={SERIES[0]} opacity="0.08" />
        <path d={path} fill="none" stroke={SERIES[0]} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {h && <><line x1={x(hover)} x2={x(hover)} y1={T} y2={y(0)} stroke="#2B1D14" strokeOpacity="0.25" /><circle cx={x(hover)} cy={y(h.value)} r="5" fill={SERIES[0]} stroke="#fff" strokeWidth="2" /></>}
      </svg>
      {h && <div className="pointer-events-none absolute top-1 rounded-lg bg-ink px-2.5 py-1.5 text-xs text-white shadow-float" style={{ left: `clamp(0px, calc(${(x(hover) / W) * 100}% - 60px), calc(100% - 130px))` }}><span className="block text-white/70">{h.full || h.label}</span><span className="font-semibold num">{format(h.value)}</span>{h.sub && <span className="block text-white/70">{h.sub}</span>}</div>}
    </div>
  )
}

// Horizontal bar list: one hue, value labels in text ink, hover shows detail.
export function BarList({ rows, format = (v) => v, color = SERIES[0], empty = 'Nothing yet' }) {
  const [hover, setHover] = useState(null)
  if (!rows.length) return <p className="py-6 text-center text-sm text-slate">{empty}</p>
  const max = Math.max(...rows.map((r) => r.value))
  return (
    <ul className="space-y-2.5">
      {rows.map((r, i) => (
        <li key={r.label} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} className="group">
          <div className="flex items-baseline justify-between gap-3 text-sm"><span className="truncate">{r.label}</span><span className="shrink-0 font-semibold num">{format(r.value)}{r.note && <span className="ml-1.5 text-xs font-normal text-slate">{r.note}</span>}</span></div>
          <div className="mt-1 h-2.5 rounded-r-[4px] bg-transparent"><div className={clsx('h-full rounded-r-[4px] transition-opacity', hover != null && hover !== i && 'opacity-50')} style={{ width: `${Math.max(2, (r.value / max) * 100)}%`, background: color }} /></div>
          {hover === i && r.detail && <p className="mt-1 text-xs text-slate">{r.detail}</p>}
        </li>
      ))}
    </ul>
  )
}

// Two-part share bar with legend and direct labels.
export function SplitBar({ parts, format = (v) => v }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1
  return (
    <div>
      <div className="flex h-4 gap-[2px] overflow-hidden rounded-[4px]" role="img" aria-label={parts.map((p) => `${p.label} ${format(p.value)}`).join(', ')}>
        {parts.map((p, i) => <div key={p.label} title={`${p.label}: ${format(p.value)} (${Math.round((p.value / total) * 100)}%)`} style={{ width: `${(p.value / total) * 100}%`, background: p.color || SERIES[i] }} />)}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm">
        {parts.map((p, i) => <li key={p.label} className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm" style={{ background: p.color || SERIES[i] }} />{p.label}<span className="font-semibold num">{format(p.value)}</span><span className="text-slate">{Math.round((p.value / total) * 100)}%</span></li>)}
      </ul>
    </div>
  )
}

// Funnel as stepped bars with conversion between steps.
export function Funnel({ steps }) {
  const max = steps[0].value || 1
  return (
    <ol className="space-y-3">
      {steps.map((s, i) => (
        <li key={s.label}>
          <div className="flex items-baseline justify-between text-sm"><span>{s.label}</span><span className="font-semibold num">{s.value.toLocaleString()}{i > 0 && <span className="ml-1.5 text-xs font-normal text-slate">{steps[i - 1].value ? Math.round((s.value / steps[i - 1].value) * 100) : 0}% of previous</span>}</span></div>
          <div className="mt-1 h-3 rounded-r-[4px]" title={`${s.label}: ${s.value}`} style={{ width: `${Math.max(2, (s.value / max) * 100)}%`, background: i === steps.length - 1 ? SERIES[1] : SERIES[0] }} />
        </li>
      ))}
    </ol>
  )
}
