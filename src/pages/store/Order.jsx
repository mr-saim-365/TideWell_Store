import { Link, useParams, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Mail, MessageCircle, Package } from 'lucide-react'
import { useShop } from '../../store'
import { Photo, price } from '../../components/product'
import { productByHandle, colorOf, SHIPPING_RATES } from '../../data/catalog'

export default function OrderPage() {
  const { id } = useParams()
  const [sp] = useSearchParams()
  const o = useShop((s) => s.orders.find((x) => x.id === id))
  if (!o || o.email !== (sp.get('e') || '').toLowerCase()) return <div className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="text-3xl font-semibold">Order not found</h1><p className="mt-2 text-slate">Look it up with your order number and email instead.</p><Link to="/track" className="btn btn-primary mt-6">Track an order</Link></div>
  const rate = SHIPPING_RATES.find((r) => r.id === o.shippingMethod)
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="flex items-start gap-4">
        <CheckCircle2 className="h-11 w-11 shrink-0 text-ok" />
        <div><p className="text-sm text-slate">Order {o.id}</p><h1 className="text-3xl font-semibold">Thank you, {o.name.split(' ')[0]}!</h1><p className="mt-1 text-slate">Your order is confirmed. {o.consent.email ? `A confirmation is on its way to ${o.email}.` : 'Save your order number to track it.'}</p></div>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="card p-5"><h2 className="font-sans font-semibold">Delivery</h2><p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{o.name}<br />{o.address.line1}{o.address.line2 && `, ${o.address.line2}`}<br />{o.address.city}, {o.address.state} {o.address.zip}</p><p className="mt-2 text-sm text-slate">{rate?.label}, {rate?.eta}</p></div>
        <div className="card p-5"><h2 className="font-sans font-semibold">Updates</h2>
          <ul className="mt-2 space-y-2 text-[15px]">
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-wine" />{o.consent.email ? `Email to ${o.email}` : 'Email updates off'}</li>
            <li className="flex items-center gap-2"><MessageCircle className="h-4 w-4 text-wine" />{o.consent.whatsapp ? `WhatsApp to ${o.phone}` : 'WhatsApp updates off'}</li>
          </ul>
          <Link to={`/track?order=${o.id}&email=${encodeURIComponent(o.email)}`} className="btn btn-primary btn-sm mt-4"><Package className="h-4 w-4" />Track this order</Link>
        </div>
      </div>
      <div className="card mt-4 p-5">
        <h2 className="font-sans font-semibold">Order summary</h2>
        <ul className="mt-4 space-y-3">{o.items.map((i) => { const p = productByHandle(i.handle); return <li key={i.variantId} className="flex items-center gap-3"><Photo id={colorOf(p, i.color).images[0]} alt={i.title} w={140} h={168} className="h-16 w-14 rounded-lg" /><span className="flex-1"><span className="block font-semibold">{i.title}</span><span className="text-sm text-slate">{i.color}{i.size !== 'One size' ? ` / ${i.size}` : ''} · Qty {i.qty}</span></span><span className="font-semibold num">{price(i.price * i.qty)}</span></li> })}</ul>
        <dl className="mt-4 space-y-1.5 border-t border-line pt-4 text-[15px]">
          <div className="flex justify-between"><dt className="text-slate">Subtotal</dt><dd className="num">{price(o.subtotal)}</dd></div>
          {o.discount > 0 && <div className="flex justify-between text-ok"><dt>Discount ({o.discountCode})</dt><dd className="num">−{price(o.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-slate">Shipping</dt><dd className="num">{o.shipping ? price(o.shipping) : 'Free'}</dd></div>
          <div className="flex justify-between pt-1 text-lg font-semibold"><dt>Paid with {o.payment.brand} ending {o.payment.last4}</dt><dd className="num">{price(o.total)}</dd></div>
        </dl>
      </div>
      <Link to="/collections/all" className="btn btn-outline mt-6">Continue shopping</Link>
    </div>
  )
}
