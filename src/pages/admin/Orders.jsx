import { useMemo, useState } from 'react'
import clsx from 'clsx'
import { Search, ArrowRight, Mail, MessageCircle, Bot, RefreshCcw } from 'lucide-react'
import { useShop } from '../../store'
import { useStaff, can } from '../../auth'
import { FULFILMENT } from '../../data/seed'
import { Badge, Pills, SidePanel, fmtDateTime, Empty } from '../../components/ui'

const TONE = { Confirmed: 'grey', Packed: 'amber', Shipped: 'blue', 'Out for delivery': 'blue', Delivered: 'green' }

export default function Orders() {
  const me = useStaff()
  const orders = useShop((s) => s.orders)
  const messages = useShop((s) => s.messages)
  const { advanceOrder, toast } = useShop()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('all')
  const [open, setOpen] = useState(null)
  const list = useMemo(() => orders.filter((o) => (status === 'all' || (status === 'open' ? o.status !== 'Delivered' : o.status === status)) && (!q || `${o.id} ${o.name} ${o.email}`.toLowerCase().includes(q.toLowerCase()))).slice(0, 150), [orders, status, q])
  const o = open && orders.find((x) => x.id === open)
  const counts = { all: orders.length, open: orders.filter((x) => x.status !== 'Delivered').length, Confirmed: orders.filter((x) => x.status === 'Confirmed').length, Shipped: orders.filter((x) => x.status === 'Shipped').length }
  return (
    <div>
      <h1 className="text-3xl font-semibold">Orders</h1>
      <p className="mt-1 text-slate">Moving an order to the next stage updates the shopper’s tracking page and messages them on the channels they opted into.</p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Pills label="Filter by status" value={status} onChange={setStatus} options={[{ value: 'all', label: 'All', count: counts.all }, { value: 'open', label: 'Not delivered', count: counts.open }, { value: 'Confirmed', label: 'To pack', count: counts.Confirmed }, { value: 'Shipped', label: 'Shipped', count: counts.Shipped }]} />
        <div className="relative ml-auto w-full sm:w-72"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" /><label htmlFor="o-q" className="sr-only">Search orders</label><input id="o-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Order, name or email" className="field h-10 pl-9" /></div>
      </div>
      <div className="card mt-4 overflow-x-auto">
        {list.length ? (
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b border-line text-left text-slate"><tr>{['Order', 'Customer', 'Placed', 'Items', 'Total', 'Status', ''].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {list.map((x) => (
                <tr key={x.id} className="cursor-pointer border-b border-line last:border-0 hover:bg-mist/60" onClick={() => setOpen(x.id)}>
                  <td className="px-4 py-3 font-semibold"><button className="hover:underline" onClick={() => setOpen(x.id)}>{x.id}</button><span className="ml-2 inline-flex gap-1 align-middle">{x.assisted && <Bot className="h-3.5 w-3.5 text-wine" aria-label="Assistant helped" />}{x.recoveredFrom && <RefreshCcw className="h-3.5 w-3.5 text-info" aria-label="Recovered cart" />}</span></td>
                  <td className="px-4 py-3">{x.name}<span className="block text-xs text-slate">{x.email}</span></td>
                  <td className="px-4 py-3 text-slate">{fmtDateTime(x.createdAt)}</td>
                  <td className="px-4 py-3 num">{x.items.reduce((a, i) => a + i.qty, 0)}</td>
                  <td className="px-4 py-3 font-semibold num">${x.total.toFixed(2)}</td>
                  <td className="px-4 py-3"><Badge tone={TONE[x.status]} dot>{x.status}</Badge></td>
                  <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>{x.status !== 'Delivered' && can(me, 'orders') && <button onClick={() => { const r = advanceOrder(x.id, me.name); if (r.ok) toast(`${x.id} marked ${r.status}`) }} className="btn btn-outline btn-sm">Mark {FULFILMENT[FULFILMENT.indexOf(x.status) + 1]}<ArrowRight className="h-4 w-4" /></button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <div className="p-6"><Empty title="No orders match" text="Try a different filter or search." /></div>}
      </div>
      <SidePanel open={!!o} onClose={() => setOpen(null)} kicker="Order" title={o?.id}>
        {o && (
          <div className="space-y-5 text-[15px]">
            <div className="flex flex-wrap gap-2"><Badge tone={TONE[o.status]} dot>{o.status}</Badge>{o.assisted && <Badge tone="wine">Assistant helped</Badge>}{o.recoveredFrom && <Badge tone="blue">Recovered from {o.recoveredFrom}</Badge>}{o.discountCode && <Badge>{o.discountCode}</Badge>}</div>
            <div><p className="font-semibold">{o.name}</p><p className="text-slate">{o.email}{o.phone && ` · ${o.phone}`}</p>{o.address && <p className="text-slate">{o.address.line1}, {o.address.city}, {o.address.state} {o.address.zip}</p>}</div>
            <ul className="divide-y divide-line rounded-xl border border-line">{o.items.map((i) => <li key={i.variantId} className="flex justify-between gap-3 px-3 py-2"><span>{i.title}<span className="block text-xs text-slate">{i.color} / {i.size} · ×{i.qty}</span></span><span className="num">${(i.price * i.qty).toFixed(2)}</span></li>)}<li className="flex justify-between px-3 py-2 font-semibold"><span>Total</span><span className="num">${o.total.toFixed(2)}</span></li></ul>
            <div><h3 className="font-sans font-semibold">Timeline</h3><ol className="mt-2 space-y-1.5">{o.timeline.map((t) => <li key={t.status} className="flex justify-between text-sm"><span>{t.status}{t.by && t.by !== 'auto' ? ` · ${t.by}` : ''}</span><span className="text-slate">{fmtDateTime(t.at)}</span></li>)}</ol>{o.carrier && <p className="mt-2 text-sm text-slate">{o.carrier} · {o.tracking}</p>}</div>
            <div><h3 className="font-sans font-semibold">Customer updates</h3><p className="mt-1 flex gap-4 text-sm"><span className="flex items-center gap-1.5"><Mail className="h-4 w-4" />{o.consent.email ? 'Email on' : 'Email off'}</span><span className="flex items-center gap-1.5"><MessageCircle className="h-4 w-4" />{o.consent.whatsapp ? 'WhatsApp on' : 'WhatsApp off'}</span></p>
              <ul className="mt-2 space-y-1.5">{messages.filter((x) => x.ref === o.id).map((x) => <li key={x.id} className="rounded-lg bg-mist px-3 py-2 text-sm"><span className="font-semibold">{x.channel === 'email' ? 'Email' : 'WhatsApp'}: {x.subject}</span><span className={clsx('ml-2 text-xs', x.status === 'Sent' ? 'text-ok' : 'text-warn')}>{x.status}{x.reason ? ` (${x.reason})` : ''}</span><span className="block text-xs text-slate">{fmtDateTime(x.at)}</span></li>)}</ul>
            </div>
            {o.status !== 'Delivered' && <button onClick={() => { const r = advanceOrder(o.id, me.name); if (r.ok) toast(`${o.id} marked ${r.status}`) }} className="btn btn-primary w-full">Mark as {FULFILMENT[FULFILMENT.indexOf(o.status) + 1]}</button>}
          </div>
        )}
      </SidePanel>
    </div>
  )
}
