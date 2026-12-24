import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import { X, Minus, Plus, Trash2, Truck, Lock, ShoppingBag, Tag, Plus as PlusIcon } from 'lucide-react'
import { useShop, lineView, cartTotals } from '../store'
import { BRAND, colorOf } from '../data/catalog'
import { Photo, price, upsellsFor, stockFor } from './product'
import Select from './Select'

export default function CartDrawer() {
  const open = useShop((s) => s.cartOpen)
  const setOpen = useShop((s) => s.setCartOpen)
  const cart = useShop((s) => s.cart)
  const inventory = useShop((s) => s.inventory)
  const { setQty, swapVariant, addToCart, applyCode, removeCode, toast } = useShop()
  const nav = useNavigate()
  const [code, setCode] = useState('')
  const [codeErr, setCodeErr] = useState('')
  const lines = useMemo(() => cart.items.map(lineView).filter(Boolean), [cart.items])
  const t = cartTotals(lines, cart.code)
  const ups = upsellsFor(lines.map((l) => l.handle), inventory, 3)
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', k); document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [open, setOpen])
  if (!open) return null
  const pct = Math.min(100, ((t.subtotal - t.discount) / BRAND.freeShipping) * 100)
  const count = lines.reduce((s, l) => s + l.qty, 0)
  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Your cart">
      <div className="absolute inset-0 bg-ink/40 animate-fade" onClick={() => setOpen(false)} />
      <aside className="absolute inset-y-0 right-0 flex w-full flex-col bg-paper shadow-float animate-[slidein_.22s_ease] sm:w-[440px]">
        <header className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-sans text-lg font-semibold">Your cart <span className="font-normal text-slate">({count})</span></h2>
          <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-xl hover:bg-mist" aria-label="Close cart"><X className="h-5 w-5" /></button>
        </header>
        {lines.length > 0 && (
          <div className="border-b border-line px-5 py-3">
            <p className="flex items-center gap-2 text-sm"><Truck className="h-4 w-4 text-wine" />{t.free ? <span className="font-semibold text-ok">You’ve unlocked free shipping</span> : <span>You’re <span className="font-semibold">{price(t.toFree)}</span> away from free shipping</span>}</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Progress to free shipping"><div className={clsx('h-full rounded-full transition-[width] duration-500', t.free ? 'bg-ok' : 'bg-wine')} style={{ width: `${pct}%` }} /></div>
          </div>
        )}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {!lines.length && (
            <div className="grid h-full place-items-center text-center">
              <div><ShoppingBag className="mx-auto h-9 w-9 text-slate/50" /><p className="mt-3 font-semibold">Your cart is empty</p><p className="mt-1 text-sm text-slate">Free shipping over ${BRAND.freeShipping}, free 30-day returns.</p><button onClick={() => { setOpen(false); nav('/collections/all') }} className="btn btn-primary mt-5">Start shopping</button></div>
            </div>
          )}
          <ul className="space-y-4">
            {lines.map((l) => {
              const max = inventory[l.variantId] || 0
              const sizes = l.product.variants.filter((v) => v.color === l.color)
              return (
                <li key={l.variantId} className="flex gap-3">
                  <Link to={`/products/${l.handle}?color=${encodeURIComponent(l.color)}`} onClick={() => setOpen(false)} className="shrink-0 overflow-hidden rounded-lg bg-mist"><Photo id={colorOf(l.product, l.color).images[0]} alt={l.title} w={200} h={240} className="h-[96px] w-[80px]" /></Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2"><p className="font-semibold leading-tight">{l.title}</p><p className="shrink-0 font-semibold num">{price(l.price * l.qty)}</p></div>
                    <p className="text-sm text-slate">{l.color}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {sizes.length > 1 && <Select size="sm" value={l.variantId} ariaLabel={`Size for ${l.title}`} onChange={(v) => { const r = swapVariant(l.variantId, v); if (!r.ok) toast(r.error, 'warn') }} options={sizes.map((v) => ({ value: v.id, label: `Size ${v.size}`, hint: (inventory[v.id] || 0) === 0 ? 'Sold out' : (inventory[v.id] || 0) <= 3 ? `${inventory[v.id]} left` : '', disabled: (inventory[v.id] || 0) === 0 && v.id !== l.variantId }))} />}
                      {sizes.length === 1 && <span className="text-xs text-slate">One size</span>}
                      <div className="inline-flex items-center rounded-lg border border-line">
                        <button onClick={() => setQty(l.variantId, l.qty - 1)} className="grid h-8 w-8 place-items-center hover:bg-mist" aria-label={`Decrease ${l.title}`}><Minus className="h-3.5 w-3.5" /></button>
                        <span className="w-7 text-center text-sm font-semibold num" aria-live="polite">{l.qty}</span>
                        <button onClick={() => { const r = setQty(l.variantId, l.qty + 1); if (!r.ok) toast(r.error, 'warn') }} disabled={l.qty >= max} className="grid h-8 w-8 place-items-center hover:bg-mist disabled:opacity-30" aria-label={`Increase ${l.title}`}><Plus className="h-3.5 w-3.5" /></button>
                      </div>
                      <button onClick={() => setQty(l.variantId, 0)} className="ml-auto grid h-8 w-8 place-items-center rounded-lg text-slate hover:bg-mist hover:text-bad" aria-label={`Remove ${l.title}`}><Trash2 className="h-4 w-4" /></button>
                    </div>
                    {max <= 3 && <p className="mt-1 text-xs text-warn">Only {max} left in this size</p>}
                  </div>
                </li>
              )
            })}
          </ul>
          {lines.length > 0 && ups.length > 0 && (
            <section className="mt-6 border-t border-line pt-4">
              <h3 className="font-sans text-sm font-semibold">Complete the look</h3>
              <ul className="mt-3 space-y-2">
                {ups.map((p) => {
                  const v = p.variants.find((x) => (inventory[x.id] || 0) > 0 && ['M', '32', 'One size'].includes(x.size)) || p.variants.find((x) => (inventory[x.id] || 0) > 0)
                  return (
                    <li key={p.handle} className="flex items-center gap-3 rounded-xl border border-line p-2">
                      <Link to={`/products/${p.handle}`} onClick={() => setOpen(false)} className="shrink-0 overflow-hidden rounded-lg"><Photo id={p.colors[0].images[0]} alt={p.title} w={140} h={160} className="h-14 w-12" /></Link>
                      <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{p.title}</p><p className="text-xs text-slate num">{price(p.price)} · {v.color}{v.size !== 'One size' ? `, ${v.size}` : ''}</p></div>
                      <button onClick={() => { const r = addToCart(v.id, 1, { open: true }); toast(r.ok ? `${p.title} added` : r.error, r.ok ? 'ok' : 'warn') }} className="btn btn-outline btn-sm" aria-label={`Add ${p.title}`}><PlusIcon className="h-4 w-4" />Add</button>
                    </li>
                  )
                })}
              </ul>
            </section>
          )}
        </div>
        {lines.length > 0 && (
          <footer className="border-t border-line px-5 py-4 space-y-3">
            {cart.code ? (
              <p className="flex items-center justify-between rounded-lg bg-ok/10 px-3 py-2 text-sm text-ok"><span className="flex items-center gap-2"><Tag className="h-4 w-4" />{cart.code} applied</span><button onClick={removeCode} className="font-semibold underline underline-offset-2">Remove</button></p>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); const r = applyCode(code); setCodeErr(r.ok ? '' : r.error); if (r.ok) { setCode(''); toast(r.label) } }} className="flex gap-2"><label className="sr-only" htmlFor="cd-code">Discount code</label><input id="cd-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Discount code" className="field h-10" /><button className="btn btn-outline btn-sm h-10">Apply</button></form>
            )}
            {codeErr && <p className="text-sm text-bad" role="alert">{codeErr}</p>}
            <dl className="space-y-1 text-sm">
              <div className="flex justify-between"><dt className="text-slate">Subtotal</dt><dd className="num">{price(t.subtotal)}</dd></div>
              {t.discount > 0 && <div className="flex justify-between text-ok"><dt>Discount</dt><dd className="num">−{price(t.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-slate">Shipping</dt><dd>{t.free ? 'Free' : 'From $6 at checkout'}</dd></div>
            </dl>
            <button onClick={() => { setOpen(false); nav('/checkout') }} className="btn btn-wine w-full h-12 text-base"><Lock className="h-4 w-4" />Checkout · {price(t.subtotal - t.discount)}</button>
            <p className="text-center text-xs text-slate">Free 30-day returns and exchanges</p>
          </footer>
        )}
      </aside>
    </div>
  )
}
