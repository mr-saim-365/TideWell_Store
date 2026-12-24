import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { DollarSign, ShoppingCart, Bot, RefreshCcw, Headset, Timer, Percent, Receipt, AlertTriangle, Table2, LineChart as LineIcon, ArrowRight } from 'lucide-react'
import { useShop, topicLabel } from '../../store'
import { DAY, dayKey } from '../../data/seed'
import { PRODUCTS } from '../../data/catalog'
import { Pills, fmtAgo } from '../../components/ui'
import { LineChart, BarList, SplitBar, Funnel, SERIES } from './charts'

const usd = (v, short) => (short && v >= 1000 ? `$${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k` : `$${Math.round(v).toLocaleString()}`)
const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}%` : '—')
const median = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)] }

function Kpi({ label, value, sub, icon: I, prev, cur, invert }) {
  const delta = prev ? ((cur - prev) / prev) * 100 : null
  const good = delta != null && (invert ? delta < 0 : delta > 0)
  return (
    <div className="card p-4">
      <p className="flex items-center gap-2 text-sm text-slate"><I className="h-4 w-4 text-wine" />{label}</p>
      <p className="mt-1 font-display text-[26px] font-semibold leading-tight num">{value}</p>
      <p className="mt-0.5 text-xs text-slate">{delta != null && Math.abs(delta) >= 0.5 && <span className={clsx('mr-1 font-semibold', good ? 'text-ok' : 'text-bad')}>{delta > 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(0)}%</span>}{sub}</p>
    </div>
  )
}

function Panel({ title, sub, action, children, className }) {
  return <section className={clsx('card p-5', className)}><div className="mb-4 flex items-start justify-between gap-3"><div><h2 className="font-sans text-[17px] font-semibold">{title}</h2>{sub && <p className="text-sm text-slate">{sub}</p>}</div>{action}</div>{children}</section>
}

export default function Dashboard() {
  const orders = useShop((s) => s.orders)
  const traffic = useShop((s) => s.traffic)
  const questions = useShop((s) => s.questions)
  const checkouts = useShop((s) => s.checkouts)
  const tickets = useShop((s) => s.tickets)
  const inventory = useShop((s) => s.inventory)
  const [range, setRange] = useState(7)
  const [table, setTable] = useState(false)
  const [, setNow] = useState(0)
  useEffect(() => { const t = setInterval(() => setNow((x) => x + 1), 30000); return () => clearInterval(t) }, [])

  const m = useMemo(() => {
    const now = Date.now()
    const from = now - range * DAY, prevFrom = from - range * DAY
    const inR = (d, a = from, b = now) => { const t = new Date(d).getTime(); return t >= a && t < b }
    const ord = orders.filter((o) => inR(o.createdAt)), prevOrd = orders.filter((o) => inR(o.createdAt, prevFrom, from))
    const days = Array.from({ length: range }, (_, i) => dayKey(now - (range - 1 - i) * DAY))
    const traf = traffic.filter((t) => days.includes(t.day))
    const prevDays = Array.from({ length: range }, (_, i) => dayKey(from - (range - 1 - i) * DAY))
    const prevTraf = traffic.filter((t) => prevDays.includes(t.day))
    const sessions = traf.reduce((s, t) => s + t.sessions, 0), prevSessions = prevTraf.reduce((s, t) => s + t.sessions, 0)
    // orders placed in this browser add sessions so conversion stays sensible
    const rev = ord.reduce((s, o) => s + o.total, 0), prevRev = prevOrd.reduce((s, o) => s + o.total, 0)
    const assisted = ord.filter((o) => o.assisted), recovered = ord.filter((o) => o.recoveredFrom)
    const cks = checkouts.filter((c) => inR(c.startedAt))
    const abandoned = cks.filter((c) => c.status !== 'Open' && c.status !== 'Completed')
    const nudged = abandoned.filter((c) => c.nudges.some((n) => n.status === 'Sent'))
    const clicked = abandoned.filter((c) => c.nudges.some((n) => n.clicked))
    const rec = abandoned.filter((c) => c.status === 'Recovered')
    const byStep = [1, 2, 3].map((st) => rec.filter((c) => Math.max(0, ...c.nudges.filter((n) => n.status === 'Sent').map((n) => n.step)) === st).length)
    const qs = questions.filter((q) => inR(q.at))
    const topics = Object.entries(qs.filter((q) => !['greeting', 'unknown'].includes(q.topic)).reduce((a, q) => ({ ...a, [q.topic]: (a[q.topic] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 7)
    const gaps = Object.entries(qs.filter((q) => q.gap).reduce((a, q) => ({ ...a, [q.gap]: (a[q.gap] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 6)
    const answered = qs.filter((q) => q.resolved).length
    const tks = tickets.filter((t) => inR(t.createdAt))
    const tResolved = tks.filter((t) => t.status === 'Resolved').length
    const frt = median(tks.map((t) => t.firstResponseMins).filter((x) => x != null))
    const series = days.map((d) => { const o = ord.filter((x) => dayKey(new Date(x.createdAt).getTime()) === d); const dt = new Date(`${d}T12:00:00`); return { label: dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), full: dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }), value: Math.round(o.reduce((s, x) => s + x.total, 0)), orders: o.length, sub: `${o.length} orders` } })
    return { ord, prevOrd, rev, prevRev, sessions, prevSessions, assisted, recovered, abandoned, nudged, clicked, rec, byStep, qs, topics, gaps, answered, tks, tResolved, frt, series, recRev: recovered.reduce((s, o) => s + o.total, 0), assistedRev: assisted.reduce((s, o) => s + o.total, 0) }
  }, [orders, traffic, questions, checkouts, tickets, range])

  const low = useMemo(() => PRODUCTS.flatMap((p) => p.variants.map((v) => ({ p, v, n: inventory[v.id] ?? 0 }))).filter((x) => x.n <= 3).sort((a, b) => a.n - b.n), [inventory])
  const pulse = orders.slice(0, 7)
  const aov = m.ord.length ? m.rev / m.ord.length : 0, prevAov = m.prevOrd.length ? m.prevRev / m.prevOrd.length : 0
  const conv = m.sessions ? m.ord.length / m.sessions : 0, prevConv = m.prevSessions ? m.prevOrd.length / m.prevSessions : 0

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-3xl font-semibold">Store performance</h1><p className="mt-1 text-slate">Sales, the shopping assistant, cart recovery and support, last {range} days compared with the {range} days before.</p></div>
        <Pills label="Date range" value={range} onChange={setRange} options={[{ value: 1, label: '24 hours' }, { value: 7, label: '7 days' }, { value: 30, label: '30 days' }]} />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi icon={DollarSign} label="Revenue" value={usd(m.rev)} cur={m.rev} prev={m.prevRev} sub="vs previous period" />
        <Kpi icon={Receipt} label="Orders" value={m.ord.length.toLocaleString()} cur={m.ord.length} prev={m.prevOrd.length} sub={`AOV ${usd(aov)}`} />
        <Kpi icon={Percent} label="Conversion rate" value={pct(m.ord.length, m.sessions)} cur={conv} prev={prevConv} sub={`${m.sessions.toLocaleString()} sessions`} />
        <Kpi icon={ShoppingCart} label="Average order value" value={`$${aov.toFixed(2)}`} cur={aov} prev={prevAov} sub="after discounts" />
        <Kpi icon={Bot} label="Assisted checkouts" value={m.assisted.length.toLocaleString()} sub={`${pct(m.assisted.length, m.ord.length)} of orders · ${usd(m.assistedRev)}`} />
        <Kpi icon={RefreshCcw} label="Recovered revenue" value={usd(m.recRev)} sub={`${m.rec.length} of ${m.abandoned.length} carts · ${pct(m.rec.length, m.abandoned.length)}`} />
        <Kpi icon={Headset} label="Support resolution" value={pct(m.answered + m.tResolved, m.qs.length)} sub={`${pct(m.answered, m.qs.length)} answered by assistant`} />
        <Kpi icon={Timer} label="First response (median)" value={m.frt != null ? `${m.frt} min` : '—'} sub={`${m.tks.length} chats handed to the team`} />
      </div>

      <div className="mt-4 grid items-start gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Panel title="Revenue by day" sub={`${usd(m.rev)} from ${m.ord.length} orders`} action={<button onClick={() => setTable(!table)} className="btn btn-outline btn-sm">{table ? <><LineIcon className="h-4 w-4" />Chart</> : <><Table2 className="h-4 w-4" />Table</>}</button>}>
          {table ? (
            <div className="max-h-[260px] overflow-y-auto rounded-xl border border-line"><table className="w-full text-sm"><thead className="sticky top-0 bg-mist text-left"><tr><th scope="col" className="px-3 py-2">Day</th><th scope="col" className="px-3 py-2 text-right">Orders</th><th scope="col" className="px-3 py-2 text-right">Revenue</th></tr></thead><tbody>{[...m.series].reverse().map((d) => <tr key={d.full} className="border-t border-line"><td className="px-3 py-2">{d.full}</td><td className="px-3 py-2 text-right num">{d.orders}</td><td className="px-3 py-2 text-right num">{usd(d.value)}</td></tr>)}</tbody></table></div>
          ) : m.series.length > 1 ? <LineChart data={m.series} format={(v, axis) => usd(v, axis)} label={`Daily revenue, last ${range} days`} height={330} /> : <p className="py-10 text-center"><span className="block font-display text-4xl font-semibold num">{usd(m.rev)}</span><span className="text-sm text-slate">today so far, {m.ord.length} orders</span></p>}
        </Panel>
        <Panel title="Live order pulse" sub="Newest orders, updating as they come in" action={<Link to="/admin/orders" className="text-sm font-semibold text-wine">All orders</Link>}>
          <ul className="divide-y divide-line">
            {pulse.map((o) => <li key={o.id} className="flex items-center gap-3 py-2.5 text-sm"><span className="relative flex h-2 w-2 shrink-0">{Date.now() - new Date(o.createdAt) < 10 * 60e3 && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-70" />}<span className="relative h-2 w-2 rounded-full bg-ok" /></span><span className="min-w-0 flex-1"><span className="font-semibold">{o.id}</span> · {o.name}<span className="block truncate text-xs text-slate">{o.items.map((i) => i.title).join(', ')}{o.assisted ? ' · assistant' : ''}{o.recoveredFrom ? ' · recovered cart' : ''}</span></span><span className="text-right"><span className="block font-semibold num">${o.total.toFixed(2)}</span><span className="text-xs text-slate">{fmtAgo(o.createdAt)}</span></span></li>)}
          </ul>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
        <Panel title="Top questions to the assistant" sub={`${m.qs.length.toLocaleString()} questions · hover a bar for an example`}>
          <BarList rows={m.topics.map(([t, n]) => ({ label: topicLabel(t), value: n, note: pct(n, m.qs.length), detail: `e.g. “${m.qs.find((q) => q.topic === t)?.text}”` }))} />
        </Panel>
        <Panel title="Catalog gaps" sub="Things shoppers asked for that we don’t sell" action={<AlertTriangle className="h-5 w-5 text-warn" />}>
          <BarList rows={m.gaps.map(([g, n]) => ({ label: g, value: n, detail: `e.g. “${m.qs.find((q) => q.gap === g)?.text}”` }))} color={SERIES[1]} empty="No unmet requests in this period" />
          <p className="mt-4 text-xs text-slate">Each request is logged when the assistant can’t find a match, so the team can see demand before buying new lines.</p>
        </Panel>
        <Panel title="Cart recovery" sub={`${usd(m.recRev)} won back`} action={<Link to="/admin/recovery" className="text-sm font-semibold text-wine">Flows</Link>}>
          <Funnel steps={[{ label: 'Checkouts abandoned', value: m.abandoned.length }, { label: 'Reached with a nudge', value: m.nudged.length }, { label: 'Clicked back to cart', value: m.clicked.length }, { label: 'Recovered as orders', value: m.rec.length }]} />
          <p className="mt-4 text-sm text-slate">Recovered after: reminder <span className="font-semibold text-ink num">{m.byStep[0]}</span> · low stock <span className="font-semibold text-ink num">{m.byStep[1]}</span> · 10% offer <span className="font-semibold text-ink num">{m.byStep[2]}</span></p>
        </Panel>
        <Panel title="Support resolution" sub="How shopper questions were closed">
          <SplitBar parts={[{ label: 'Answered by assistant', value: m.answered }, { label: 'Handed to the team', value: m.qs.length - m.answered }]} format={(v) => v.toLocaleString()} />
          <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-4 text-sm">
            <div><dt className="text-slate">Team chats</dt><dd className="font-display text-xl font-semibold num">{m.tks.length}</dd></div>
            <div><dt className="text-slate">Resolved</dt><dd className="font-display text-xl font-semibold num">{pct(m.tResolved, m.tks.length)}</dd></div>
            <div><dt className="text-slate">Still open</dt><dd className="font-display text-xl font-semibold num">{m.tks.length - m.tResolved}</dd></div>
          </dl>
          <Link to="/admin/support" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-wine">Open support inbox <ArrowRight className="h-4 w-4" /></Link>
        </Panel>
        <Panel title="Low stock" sub={`${low.length} sizes at 3 or fewer`} action={<Link to="/admin/inventory" className="text-sm font-semibold text-wine">Restock</Link>} className="xl:col-span-2">
          {low.length ? (
            <ul className="grid gap-x-6 sm:grid-cols-2">
              {low.slice(0, 10).map(({ p, v, n }) => <li key={v.id} className="flex items-center gap-3 border-b border-line py-2.5 text-sm"><span className={clsx('grid h-7 min-w-9 place-items-center rounded-md px-1.5 text-xs font-bold num', n === 0 ? 'bg-bad text-white' : 'bg-warn/15 text-warn')}>{n === 0 ? 'Out' : n}</span><span className="min-w-0 flex-1 truncate"><span className="font-semibold">{p.title}</span> · {v.color}{v.size !== 'One size' ? `, ${v.size}` : ''}</span><span className="text-xs text-slate">{v.sku}</span></li>)}
            </ul>
          ) : <p className="py-6 text-center text-sm text-slate">Every size is well stocked.</p>}
          {low.length > 10 && <p className="mt-3 text-sm text-slate">and {low.length - 10} more</p>}
        </Panel>
      </div>
    </div>
  )
}

