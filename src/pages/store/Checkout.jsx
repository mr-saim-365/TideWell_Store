import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import { Lock, ChevronLeft, Tag, ShoppingBag, CreditCard, Info } from 'lucide-react'
import { useShop, lineView, cartTotals } from '../../store'
import { SHIPPING_RATES, BRAND, colorOf } from '../../data/catalog'
import { Logo, Field, Toasts } from '../../components/ui'
import { Photo, price } from '../../components/product'
import Select from '../../components/Select'

const STATES = ['AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY']
const emailOk = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim())
const luhn = (n) => { const d = n.replace(/\D/g, ''); if (d.length < 13) return false; let s = 0; for (let i = 0; i < d.length; i++) { let x = +d[d.length - 1 - i]; if (i % 2) { x *= 2; if (x > 9) x -= 9 } s += x } return s % 10 === 0 }
const brandOf = (n) => (/^4/.test(n) ? 'Visa' : /^(5[1-5]|2[2-7])/.test(n) ? 'Mastercard' : /^3[47]/.test(n) ? 'Amex' : 'Card')

function Tick({ on, onChange, children, id }) {
  return <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-[15px]"><input id={id} type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-[18px] w-[18px] shrink-0 accent-[#2b1d14]" /><span>{children}</span></label>
}

export default function Checkout() {
  const nav = useNavigate()
  const cart = useShop((s) => s.cart)
  const checkoutId = useShop((s) => s.checkoutId)
  const checkout = useShop((s) => s.checkouts.find((c) => c.id === s.checkoutId))
  const { saveContact, placeOrder, applyCode, removeCode } = useShop()
  const lines = useMemo(() => cart.items.map(lineView).filter(Boolean), [cart.items])
  const [f, setF] = useState(() => ({ email: checkout?.email || '', phone: checkout?.phone || '', consentEmail: checkout?.consent?.email ?? true, consentWhatsapp: checkout?.consent?.whatsapp ?? false, first: checkout?.name?.split(' ')[0] || '', last: checkout?.name?.split(' ').slice(1).join(' ') || '', line1: '', line2: '', city: '', state: 'OR', zip: '', method: 'standard', card: '', exp: '', cvc: '', cardName: '' }))
  const [code, setCode] = useState('')
  const [codeMsg, setCodeMsg] = useState(null)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v?.target ? v.target.value : v }))
  const t = cartTotals(lines, cart.code, f.method)
  useEffect(() => { document.title = `Checkout · ${BRAND.name}` ; return () => { document.title = `${BRAND.name} · Everyday clothing, made to last` } }, [])
  useEffect(() => { const h = setInterval(() => useShop.getState().heartbeat(), 15000); return () => clearInterval(h) }, [])
  // Once there's a valid email, the checkout is saved so an abandoned cart can be recovered.
  const saveIfReady = (patch = {}) => { const x = { ...f, ...patch }; if (emailOk(x.email) && lines.length) saveContact({ email: x.email, phone: x.phone, name: `${x.first} ${x.last}`.trim(), consentEmail: x.consentEmail, consentWhatsapp: x.consentWhatsapp }) }

  if (!lines.length) return (
    <div className="grid min-h-screen place-items-center bg-page px-4 text-center"><div><ShoppingBag className="mx-auto h-10 w-10 text-slate/60" /><h1 className="mt-4 text-2xl font-semibold">Your cart is empty</h1><p className="mt-1 text-slate">Add something you like and come back here to check out.</p><Link to="/collections/all" className="btn btn-primary mt-6">Continue shopping</Link></div></div>
  )

  const submit = (e) => {
    e.preventDefault()
    const er = {}
    if (!emailOk(f.email)) er.email = 'Enter a valid email address.'
    if (f.consentWhatsapp && f.phone.replace(/\D/g, '').length < 10) er.phone = 'Add a mobile number for WhatsApp updates, or untick that box.'
    if (!f.first.trim()) er.first = 'Enter your first name.'
    if (!f.last.trim()) er.last = 'Enter your last name.'
    if (!f.line1.trim()) er.line1 = 'Enter your street address.'
    if (!f.city.trim()) er.city = 'Enter a city.'
    if (!/^\d{5}(-\d{4})?$/.test(f.zip.trim())) er.zip = 'Enter a 5-digit ZIP code.'
    const card = f.card.replace(/\s/g, '')
    if (!luhn(card)) er.card = 'That card number isn’t valid.'
    const [mm, yy] = f.exp.split('/').map((x) => parseInt(x, 10))
    const now = new Date()
    if (!mm || mm > 12 || !yy || 2000 + yy < now.getFullYear() || (2000 + yy === now.getFullYear() && mm < now.getMonth() + 1)) er.exp = 'Enter a valid expiry date (MM/YY).'
    if (!/^\d{3,4}$/.test(f.cvc)) er.cvc = 'Enter the 3 or 4 digit security code.'
    if (!f.cardName.trim()) er.cardName = 'Enter the name on the card.'
    setErrors(er)
    if (Object.keys(er).length) { document.getElementById(Object.keys(er)[0] === 'first' ? 'co-first' : `co-${Object.keys(er)[0]}`)?.focus(); return }
    setBusy(true)
    saveIfReady()
    setTimeout(() => {
      // Only the card brand and last four digits are kept, never the full number.
      const r = placeOrder({ email: f.email, phone: f.phone, name: `${f.first.trim()} ${f.last.trim()}`, address: { line1: f.line1.trim(), line2: f.line2.trim(), city: f.city.trim(), state: f.state, zip: f.zip.trim(), country: 'United States' }, shippingMethod: f.method, payment: { brand: brandOf(card), last4: card.slice(-4) }, consentEmail: f.consentEmail, consentWhatsapp: f.consentWhatsapp })
      setBusy(false)
      if (!r.ok) { setErrors({ form: r.error }); return }
      nav(`/orders/${r.order.id}?e=${encodeURIComponent(r.order.email)}`, { replace: true })
    }, 900)
  }

  const summary = (
    <div>
      <ul className="space-y-4">
        {lines.map((l) => <li key={l.variantId} className="flex items-center gap-3"><span className="relative shrink-0"><Photo id={colorOf(l.product, l.color).images[0]} alt={l.title} w={140} h={168} className="h-16 w-14 rounded-lg border border-line" /><span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-slate px-1 text-[11px] font-bold text-white">{l.qty}</span></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{l.title}</span><span className="text-xs text-slate">{l.color}{l.size !== 'One size' ? ` / ${l.size}` : ''}</span></span><span className="text-sm font-semibold num">{price(l.price * l.qty)}</span></li>)}
      </ul>
      <div className="mt-5 border-t border-line pt-5">
        {cart.code ? <p className="flex items-center justify-between text-sm"><span className="flex items-center gap-2 rounded-md bg-mist px-2 py-1 font-semibold"><Tag className="h-3.5 w-3.5" />{cart.code}</span><button type="button" onClick={removeCode} className="text-slate underline underline-offset-2">Remove</button></p>
          : <div className="flex gap-2"><label className="sr-only" htmlFor="co-code">Discount code</label><input id="co-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Discount code" className="field" /><button type="button" onClick={() => { const r = applyCode(code); setCodeMsg(r); if (r.ok) setCode('') }} className="btn btn-outline">Apply</button></div>}
        {codeMsg && !codeMsg.ok && <p className="mt-1.5 text-sm text-bad" role="alert">{codeMsg.error}</p>}
      </div>
      <dl className="mt-5 space-y-2 border-t border-line pt-5 text-[15px]">
        <div className="flex justify-between"><dt>Subtotal</dt><dd className="num">{price(t.subtotal)}</dd></div>
        {t.discount > 0 && <div className="flex justify-between text-ok"><dt>Discount ({cart.code})</dt><dd className="num">−{price(t.discount)}</dd></div>}
        <div className="flex justify-between"><dt>Shipping</dt><dd className="num">{t.shipping ? price(t.shipping) : 'Free'}</dd></div>
        <div className="flex justify-between pt-2 text-lg font-semibold"><dt>Total</dt><dd className="num"><span className="mr-1 text-xs font-normal text-slate">USD</span>{price(t.total)}</dd></div>
      </dl>
    </div>
  )

  return (
    <div className="min-h-screen bg-page">
      <header className="border-b border-line bg-paper"><div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6"><Link to="/" aria-label="Back to store"><Logo /></Link><span className="flex items-center gap-1.5 text-sm text-slate"><Lock className="h-4 w-4" />Secure checkout</span></div></header>
      <div className="border-b border-line bg-mist lg:hidden">
        <button onClick={() => setSummaryOpen(!summaryOpen)} aria-expanded={summaryOpen} className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 text-sm font-semibold text-wine sm:px-6"><span>{summaryOpen ? 'Hide' : 'Show'} order summary</span><span className="text-base text-ink num">{price(t.total)}</span></button>
        {summaryOpen && <div className="mx-auto max-w-6xl px-4 pb-5 sm:px-6">{summary}</div>}
      </div>
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_400px]">
        <form onSubmit={submit} noValidate className="space-y-9">
          <section aria-labelledby="h-contact">
            <div className="flex items-baseline justify-between"><h2 id="h-contact" className="font-sans text-xl font-semibold">Contact</h2><Link to="/" className="text-sm text-wine underline underline-offset-2">Keep shopping</Link></div>
            <div className="mt-4 space-y-3">
              <Field label="Email" id="co-email" error={errors.email}><input id="co-email" type="email" autoComplete="email" value={f.email} onChange={set('email')} onBlur={() => saveIfReady()} className="field" /></Field>
              <Tick id="co-ce" on={f.consentEmail} onChange={(v) => { set('consentEmail')(v); saveIfReady({ consentEmail: v }) }}>Email me order updates and a reminder if I leave something in my cart. <span className="text-slate">Unsubscribe any time from any email.</span></Tick>
              <Field label="Mobile number" id="co-phone" optional error={errors.phone} hint="For WhatsApp updates only. We never call."><input id="co-phone" type="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} onBlur={() => saveIfReady()} placeholder="(503) 555-0100" className="field" /></Field>
              <Tick id="co-cw" on={f.consentWhatsapp} onChange={(v) => { set('consentWhatsapp')(v); saveIfReady({ consentWhatsapp: v }) }}>Send me order and cart updates on WhatsApp. <span className="text-slate">Reply STOP to opt out. Message rates may apply.</span></Tick>
            </div>
          </section>
          <section aria-labelledby="h-ship">
            <h2 id="h-ship" className="font-sans text-xl font-semibold">Delivery</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="First name" id="co-first" error={errors.first}><input id="co-first" autoComplete="given-name" value={f.first} onChange={set('first')} onBlur={() => saveIfReady()} className="field" /></Field>
              <Field label="Last name" id="co-last" error={errors.last}><input id="co-last" autoComplete="family-name" value={f.last} onChange={set('last')} onBlur={() => saveIfReady()} className="field" /></Field>
              <Field label="Address" id="co-line1" error={errors.line1} className="sm:col-span-2"><input id="co-line1" autoComplete="address-line1" value={f.line1} onChange={set('line1')} className="field" /></Field>
              <Field label="Apartment, suite, etc." id="co-line2" optional className="sm:col-span-2"><input id="co-line2" autoComplete="address-line2" value={f.line2} onChange={set('line2')} className="field" /></Field>
              <Field label="City" id="co-city" error={errors.city}><input id="co-city" autoComplete="address-level2" value={f.city} onChange={set('city')} className="field" /></Field>
              <div className="grid grid-cols-2 gap-3">
                <div><span className="label" id="co-state-l">State</span><Select full value={f.state} onChange={set('state')} ariaLabel="State" searchable options={STATES.map((s) => ({ value: s, label: s }))} /></div>
                <Field label="ZIP code" id="co-zip" error={errors.zip}><input id="co-zip" inputMode="numeric" autoComplete="postal-code" value={f.zip} onChange={set('zip')} className="field" /></Field>
              </div>
            </div>
            <fieldset className="mt-5"><legend className="label">Shipping method</legend>
              <div className="overflow-hidden rounded-xl border border-line bg-paper">
                {SHIPPING_RATES.map((r, i) => { const free = r.id === 'standard' && cartTotals(lines, cart.code, 'standard').free; return (
                  <label key={r.id} className={clsx('flex cursor-pointer items-center gap-3 px-4 py-3.5', i && 'border-t border-line', f.method === r.id && 'bg-wine-light/40')}>
                    <input type="radio" name="method" value={r.id} checked={f.method === r.id} onChange={() => set('method')(r.id)} className="h-[18px] w-[18px] accent-[#2b1d14]" />
                    <span className="flex-1"><span className="block font-semibold">{r.label}</span><span className="text-sm text-slate">{r.eta}</span></span>
                    <span className="font-semibold num">{free ? 'Free' : price(r.price)}</span>
                  </label>
                ) })}
              </div>
            </fieldset>
          </section>
          <section aria-labelledby="h-pay">
            <h2 id="h-pay" className="font-sans text-xl font-semibold">Payment</h2>
            <p className="mt-1 text-sm text-slate">All transactions are secure and encrypted.</p>
            <div className="mt-4 rounded-xl border border-line bg-paper p-4">
              <p className="mb-3 flex items-start gap-2 rounded-lg bg-info/10 px-3 py-2 text-sm text-info"><Info className="mt-0.5 h-4 w-4 shrink-0" /><span>Test mode: no real charge is made. Use card <span className="font-semibold num">4242 4242 4242 4242</span>, any future date and any 3 digits.</span></p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Card number" id="co-card" error={errors.card} className="sm:col-span-2"><div className="relative"><CreditCard className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate" /><input id="co-card" inputMode="numeric" autoComplete="cc-number" value={f.card} onChange={(e) => set('card')(e.target.value.replace(/\D/g, '').slice(0, 19).replace(/(.{4})/g, '$1 ').trim())} placeholder="1234 1234 1234 1234" className="field pr-10 num" /></div></Field>
                <Field label="Expiry (MM/YY)" id="co-exp" error={errors.exp}><input id="co-exp" inputMode="numeric" autoComplete="cc-exp" value={f.exp} onChange={(e) => { const d = e.target.value.replace(/\D/g, '').slice(0, 4); set('exp')(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d) }} placeholder="MM/YY" className="field num" /></Field>
                <Field label="Security code" id="co-cvc" error={errors.cvc}><input id="co-cvc" inputMode="numeric" autoComplete="cc-csc" value={f.cvc} onChange={(e) => set('cvc')(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="CVC" className="field num" /></Field>
                <Field label="Name on card" id="co-cardName" error={errors.cardName} className="sm:col-span-2"><input id="co-cardName" autoComplete="cc-name" value={f.cardName} onChange={set('cardName')} className="field" /></Field>
              </div>
            </div>
          </section>
          {errors.form && <p className="rounded-xl bg-bad/10 px-4 py-3 text-sm font-medium text-bad" role="alert">{errors.form}</p>}
          <button disabled={busy} className="btn btn-wine h-14 w-full text-base">{busy ? 'Processing payment…' : <><Lock className="h-4 w-4" />Pay {price(t.total)}</>}</button>
          <p className="flex items-center gap-1.5 text-sm text-slate"><ChevronLeft className="h-4 w-4" /><button type="button" onClick={() => { nav('/'); useShop.getState().setCartOpen(true) }} className="underline underline-offset-2">Return to cart</button></p>
          {checkoutId && checkout?.status === 'Open' && <p className="sr-only">Checkout saved</p>}
        </form>
        <aside className="hidden lg:block"><div className="sticky top-6 rounded-2xl border border-line bg-mist/60 p-6">{summary}</div></aside>
      </div>
      <Toasts />
    </div>
  )
}
