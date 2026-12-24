import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import clsx from 'clsx'
import { Check, Package, Truck, Home, Box, Mail, MessageCircle, RotateCcw } from 'lucide-react'
import { useShop } from '../../store'
import { FULFILMENT } from '../../data/seed'
import { productByHandle, colorOf } from '../../data/catalog'
import { Photo, price } from '../../components/product'
import { Field } from '../../components/ui'

const ICON = { Confirmed: Check, Packed: Box, Shipped: Truck, 'Out for delivery': Package, Delivered: Home }
const when = (d) => new Date(d).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

function Updates({ o }) {
  const setOrderConsent = useShop((s) => s.setOrderConsent)
  const toast = useShop((s) => s.toast)
  const [phone, setPhone] = useState(o.phone || '')
  const [err, setErr] = useState('')
  const save = (c) => { const r = setOrderConsent(o.id, o.email, { ...o.consent, ...c, phone }); setErr(r.ok ? '' : r.error); if (r.ok) toast('Update preferences saved') }
  return (
    <div className="card p-5">
      <h2 className="font-sans font-semibold">Get updates for this order</h2>
      <p className="mt-1 text-sm text-slate">We’ll message you when it ships, when it’s out for delivery and when it arrives. Turn off any time.</p>
      <div className="mt-4 space-y-3">
        <label className="flex items-center gap-3"><input type="checkbox" checked={o.consent.email} onChange={(e) => save({ email: e.target.checked })} className="h-[18px] w-[18px] accent-[#2b1d14]" /><Mail className="h-4 w-4 text-wine" /><span>Email to {o.email}</span></label>
        <label className="flex items-center gap-3"><input type="checkbox" checked={o.consent.whatsapp} onChange={(e) => save({ whatsapp: e.target.checked })} className="h-[18px] w-[18px] accent-[#2b1d14]" /><MessageCircle className="h-4 w-4 text-wine" /><span>WhatsApp{o.consent.whatsapp && o.phone ? ` to ${o.phone}` : ''}</span></label>
        {!o.consent.whatsapp && <Field label="Mobile for WhatsApp" id="tr-ph" optional error={err}><input id="tr-ph" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(503) 555-0100" className="field" /></Field>}
      </div>
    </div>
  )
}

export default function Track() {
  const [sp, setSp] = useSearchParams()
  const trackOrder = useShop((s) => s.trackOrder)
  const [id, setId] = useState(sp.get('order') || '')
  const [email, setEmail] = useState(sp.get('email') || '')
  const [err, setErr] = useState('')
  const found = useShop((s) => { const q = sp.get('order'), e = sp.get('email'); if (!q || !e) return null; const o = s.orders.find((x) => x.id.toLowerCase() === q.toLowerCase()); return o && o.email === e.toLowerCase() ? o : null })
  useEffect(() => { if (sp.get('order') && sp.get('email') && !found) setErr('We couldn’t find an order with that number and email. Check both and try again.') }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const submit = (e) => { e.preventDefault(); const r = trackOrder(id, email); if (!r.ok) return setErr(r.error); setErr(''); setSp({ order: r.order.id, email: r.order.email }) }
  if (!found) return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <h1 className="text-3xl font-semibold">Track your order</h1>
      <p className="mt-2 text-slate">Enter the order number from your confirmation and the email you checked out with.</p>
      <form onSubmit={submit} className="card mt-6 space-y-4 p-5">
        <Field label="Order number" id="tk-id"><input id="tk-id" value={id} onChange={(e) => setId(e.target.value)} placeholder="TW-10044" className="field" required /></Field>
        <Field label="Email" id="tk-em"><input id="tk-em" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field" required /></Field>
        {err && <p className="rounded-lg bg-bad/10 px-3 py-2 text-sm text-bad" role="alert">{err}</p>}
        <button className="btn btn-primary w-full">Find my order</button>
      </form>
      <p className="mt-4 text-sm text-slate">Can’t find your order number? Ask the assistant at the bottom right and we’ll help.</p>
    </div>
  )
  const o = found
  const step = FULFILMENT.indexOf(o.status)
  const at = Object.fromEntries(o.timeline.map((t) => [t.status, t.at]))
  const eta = new Date(new Date(o.createdAt).getTime() + (o.shippingMethod === 'express' ? 2 : 5) * 864e5)
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="text-sm text-slate"><Link to="/track" onClick={() => setSp({})} className="underline underline-offset-2">Track another order</Link></p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-3xl font-semibold">Order {o.id}</h1><p className="mt-1 text-slate">Placed {when(o.createdAt)}</p></div>
        <p className="rounded-xl bg-wine-light px-4 py-2 text-right"><span className="block text-xs font-semibold uppercase tracking-wide text-wine">{o.status === 'Delivered' ? 'Delivered' : 'Estimated delivery'}</span><span className="font-display text-lg font-semibold">{o.status === 'Delivered' ? when(at.Delivered) : eta.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</span></p>
      </div>
      <div className="card mt-6 p-6">
        <ol className="grid gap-5 sm:grid-cols-5 sm:gap-2" aria-label="Order progress">
          {FULFILMENT.map((s, i) => { const I = ICON[s], done = i <= step; return (
            <li key={s} className="flex items-center gap-3 sm:flex-col sm:text-center" aria-current={i === step ? 'step' : undefined}>
              <span className={clsx('grid h-11 w-11 shrink-0 place-items-center rounded-full', done ? 'bg-wine text-white' : 'bg-mist text-slate', i === step && 'ring-4 ring-wine-light')}><I className="h-5 w-5" /></span>
              <span><span className={clsx('block text-sm font-semibold', !done && 'text-slate')}>{s}</span><span className="text-xs text-slate">{at[s] ? when(at[s]) : '—'}</span></span>
            </li>
          ) })}
        </ol>
        <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-line max-sm:hidden"><div className="h-full rounded-full bg-wine transition-[width] duration-700" style={{ width: `${(step / (FULFILMENT.length - 1)) * 100}%` }} /></div>
        {o.carrier && <p className="mt-5 text-[15px]"><span className="font-semibold">{o.carrier}</span> · tracking <span className="num">{o.tracking}</span></p>}
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-[1.3fr_1fr]">
        <div className="card p-5">
          <h2 className="font-sans font-semibold">In this order</h2>
          <ul className="mt-4 space-y-3">{o.items.map((i) => { const p = productByHandle(i.handle); return <li key={i.variantId} className="flex items-center gap-3"><Photo id={colorOf(p, i.color).images[0]} alt={i.title} w={140} h={168} className="h-16 w-14 rounded-lg" /><span className="flex-1"><Link to={`/products/${i.handle}`} className="block font-semibold hover:underline">{i.title}</Link><span className="text-sm text-slate">{i.color}{i.size !== 'One size' ? ` / ${i.size}` : ''} · Qty {i.qty}</span></span><span className="font-semibold num">{price(i.price * i.qty)}</span></li> })}</ul>
          <p className="mt-4 border-t border-line pt-4 text-[15px]"><span className="text-slate">Shipping to</span> {o.address.line1}, {o.address.city}, {o.address.state} {o.address.zip}</p>
          {o.status === 'Delivered' && <p className="mt-3 flex items-center gap-2 rounded-lg bg-mist px-3 py-2 text-sm"><RotateCcw className="h-4 w-4 text-wine" />Not the right fit? Returns and exchanges are free until {new Date(new Date(at.Delivered).getTime() + 30 * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}. Ask the assistant to start one.</p>}
        </div>
        <Updates o={o} />
      </div>
    </div>
  )
}
