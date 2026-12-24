import { useState } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { img, colorOf, PRODUCTS } from '../data/catalog'
import { useShop } from '../store'

// Photo with a neutral fallback so a missing image never breaks a layout.
export function Photo({ id, alt, className, w = 900, h, eager, sizes }) {
  const [bad, setBad] = useState(false)
  if (bad || !id) return <div className={clsx('bg-mist', className)} role="img" aria-label={alt} />
  return <img src={img(id, w, h)} srcSet={`${img(id, Math.round(w / 2), h && Math.round(h / 2))} ${Math.round(w / 2)}w, ${img(id, w, h)} ${w}w`} sizes={sizes || '(min-width: 1024px) 25vw, 50vw'} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setBad(true)} className={clsx('object-cover img-fade', className)} />
}

export const price = (n) => `$${Number(n).toFixed(n % 1 ? 2 : 0)}`
export const stockFor = (inventory, p, color) => p.variants.filter((v) => !color || v.color === color).reduce((s, v) => s + (inventory[v.id] || 0), 0)

export function Swatches({ p, value, onChange, size = 22, label = true }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label="Colour">
      {p.colors.map((c) => (
        <button key={c.name} type="button" role="radio" aria-checked={value === c.name} aria-label={c.name} title={c.name} onClick={(e) => { e.preventDefault(); onChange(c.name) }}
          className={clsx('grid place-items-center rounded-full transition-shadow', value === c.name ? 'ring-2 ring-ink ring-offset-2 ring-offset-paper' : 'ring-1 ring-line hover:ring-ink/40')} style={{ width: size, height: size }}>
          <span className="block rounded-full" style={{ width: size - 4, height: size - 4, background: c.hex, boxShadow: 'inset 0 0 0 1px rgb(0 0 0 / 0.1)' }} />
        </button>
      ))}
      {label && p.colors.length > 1 && <span className="ml-1 text-xs text-slate">{p.colors.length} colours</span>}
    </div>
  )
}

export function ProductCard({ p, eager }) {
  const inventory = useShop((s) => s.inventory)
  const [color, setColor] = useState(p.colors[0].name)
  const c = colorOf(p, color)
  const left = stockFor(inventory, p, color)
  const soldOut = left === 0
  return (
    <article className="group">
      <Link to={`/products/${p.handle}?color=${encodeURIComponent(color)}`} className="relative block overflow-hidden rounded-xl bg-mist">
        <Photo id={c.images[0]} alt={`${p.title} in ${c.name}`} w={700} h={840} eager={eager} className="aspect-[5/6] w-full transition-transform duration-500 group-hover:scale-[1.03]" />
        {c.images[1] && <Photo id={c.images[1]} alt="" w={700} h={840} className="absolute inset-0 aspect-[5/6] w-full opacity-0 transition-opacity duration-300 group-hover:opacity-100" />}
        <span className="absolute left-2.5 top-2.5 flex gap-1.5">
          {p.badge && <span className={clsx('rounded-md px-2 py-0.5 text-[11px] font-semibold', p.badge === 'Sale' ? 'bg-bad text-white' : 'bg-white/95 text-ink')}>{p.badge}</span>}
          {soldOut && <span className="rounded-md bg-ink/85 px-2 py-0.5 text-[11px] font-semibold text-white">Sold out</span>}
        </span>
      </Link>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-[15px] font-semibold"><Link to={`/products/${p.handle}?color=${encodeURIComponent(color)}`} className="hover:underline underline-offset-2">{p.title}</Link></h3>
          <p className="text-sm text-slate">{c.name}{!soldOut && left <= 6 && <span className="text-warn"> · Only {left} left</span>}</p>
        </div>
        <p className="shrink-0 text-right text-[15px] font-semibold num">{price(p.price)}{p.compareAt && <span className="block text-xs font-normal text-slate line-through">{price(p.compareAt)}</span>}</p>
      </div>
      {p.colors.length > 1 && <div className="mt-2"><Swatches p={p} value={color} onChange={setColor} size={20} label={false} /></div>}
    </article>
  )
}

// "Complete the look": complementary in-stock pieces not already in the cart.
const PAIRS = { Tops: ['Bottoms', 'Outerwear', 'Accessories'], Bottoms: ['Tops', 'Outerwear', 'Accessories'], Outerwear: ['Tops', 'Bottoms', 'Accessories'], Accessories: ['Tops', 'Accessories'] }
export function upsellsFor(handles, inventory, n = 3) {
  const inCart = PRODUCTS.filter((p) => handles.includes(p.handle))
  const want = [...new Set(inCart.flatMap((p) => PAIRS[p.type]))]
  return PRODUCTS.filter((p) => !handles.includes(p.handle) && (!want.length || want.includes(p.type)) && stockFor(inventory, p) > 0)
    .sort((a, b) => (want.indexOf(a.type) - want.indexOf(b.type)) || a.price - b.price).slice(0, n)
}
