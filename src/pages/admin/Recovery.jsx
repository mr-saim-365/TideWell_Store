import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { Mail, MessageCircle, Clock, ExternalLink, Ban } from 'lucide-react'
import { useShop, TIMING, NUDGE_COPY } from '../../store'
import { useStaff, can } from '../../auth'
import { Badge, Pills, Segmented, fmtDateTime, fmtAgo, Empty, Modal } from '../../components/ui'

const TONE = { Open: 'grey', Abandoned: 'amber', Recovered: 'green', Completed: 'blue' }
const fmtDelay = (ms) => (ms >= 36e5 ? `${ms / 36e5} h` : `${ms / 6e4} min`)

function MessageView({ m, onClose }) {
  if (!m) return null
  const unsub = `/unsubscribe?c=${m.channel}&to=${encodeURIComponent(m.to)}`
  return (
    <Modal open onClose={onClose} title={m.channel === 'email' ? m.subject : 'WhatsApp message'}>
      <p className="text-sm text-slate">To {m.to} · {fmtDateTime(m.at)}</p>
      {m.channel === 'email' ? (
        <div className="mt-4 rounded-xl border border-line bg-paper p-5 text-[15px] leading-relaxed">
          <p className="font-display text-lg font-semibold tracking-[0.14em]">TIDEWELL</p>
          <p className="mt-4">{m.body}</p>
          {m.link && <Link to={m.link} target="_blank" className="btn btn-wine mt-5">{m.kind === 'recovery' ? 'Return to my cart' : 'Track my order'}</Link>}
          <p className="mt-6 border-t border-line pt-3 text-xs text-slate">You’re getting this because you opted in at checkout. <Link to={unsub} target="_blank" className="underline">Unsubscribe</Link></p>
        </div>
      ) : (
        <div className="mt-4 rounded-xl bg-[#ECE5DD] p-4"><p className="ml-auto max-w-[85%] whitespace-pre-line rounded-xl rounded-tr-sm bg-paper px-3 py-2 text-[15px] shadow-sm">{m.body}</p>{m.link && <p className="mt-3 text-sm"><Link to={m.link} target="_blank" className="font-semibold text-info underline">Open link</Link> · <Link to={unsub} target="_blank" className="text-slate underline">Simulate STOP reply</Link></p>}</div>
      )}
      {m.status !== 'Sent' && <p className="mt-3 text-sm text-warn">Not sent: {m.reason}</p>}
    </Modal>
  )
}

export default function Recovery() {
  const me = useStaff()
  const checkouts = useShop((s) => s.checkouts)
  const messages = useShop((s) => s.messages)
  const optOuts = useShop((s) => s.optOuts)
  const fast = useShop((s) => s.settings.fastTiming)
  const { setSetting, toast } = useShop()
  const [tab, setTab] = useState('carts')
  const [view, setView] = useState(null)
  const T = fast ? TIMING.fast : TIMING.standard
  const recent = useMemo(() => checkouts.filter((c) => c.status !== 'Completed').slice(0, 60), [checkouts])
  const stats = [1, 2, 3].map((st) => {
    const sent = checkouts.filter((c) => c.nudges.some((n) => n.step === st && n.status === 'Sent'))
    return { sent: sent.length, clicked: sent.filter((c) => c.nudges.some((n) => n.step === st && n.clicked)).length, recovered: sent.filter((c) => c.status === 'Recovered' && Math.max(...c.nudges.filter((n) => n.status === 'Sent').map((n) => n.step)) === st).length }
  })
  const outbox = messages.filter((m) => m.kind !== 'support').slice(0, 80)
  return (
    <div>
      <h1 className="text-3xl font-semibold">Cart recovery & updates</h1>
      <p className="mt-1 text-slate">When a shopper enters their email at checkout and leaves, they get up to three nudges on the channels they agreed to. Every message carries an unsubscribe link, and any reply or purchase stops the rest.</p>

      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {NUDGE_COPY.map((n, i) => (
          <div key={n.title} className="card p-4">
            <p className="flex items-center justify-between text-sm"><span className="font-semibold">Step {i + 1} · {n.title}</span><span className="flex items-center gap-1 text-slate"><Clock className="h-3.5 w-3.5" />{fmtDelay(T.nudges[i])} after</span></p>
            <p className="mt-1 text-sm text-slate">{n.desc}</p>
            <dl className="mt-3 grid grid-cols-3 border-t border-line pt-3 text-sm"><div><dt className="text-slate">Sent</dt><dd className="font-semibold num">{stats[i].sent}</dd></div><div><dt className="text-slate">Clicked</dt><dd className="font-semibold num">{stats[i].clicked}</dd></div><div><dt className="text-slate">Recovered</dt><dd className="font-semibold text-ok num">{stats[i].recovered}</dd></div></dl>
          </div>
        ))}
      </div>

      <section className="card mt-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-xl"><h2 className="font-sans text-[17px] font-semibold">Timing</h2><p className="text-sm text-slate">Use minutes to test the whole flow in one sitting: a checkout left for {fmtDelay(TIMING.fast.abandonAfter)} counts as abandoned. Switch to hours for a live store (abandoned after {fmtDelay(TIMING.standard.abandonAfter)}, nudges at 1 h, 24 h and 72 h).</p></div>
          <div className="w-full sm:w-80">{can(me, 'recoverySettings') ? <Segmented label="Recovery timing" value={fast ? 'fast' : 'standard'} onChange={(v) => { setSetting('fastTiming', v === 'fast'); toast(`Timing set to ${TIMING[v].label.toLowerCase()}`) }} options={[{ value: 'fast', label: 'Minutes', hint: 'For testing' }, { value: 'standard', label: 'Hours', hint: 'Live store' }]} /> : <p className="text-sm">Currently: <span className="font-semibold">{T.label}</span>. Only the store owner can change this.</p>}</div>
        </div>
      </section>

      <div className="mt-6"><Pills label="View" value={tab} onChange={setTab} options={[{ value: 'carts', label: 'Checkouts', count: recent.filter((c) => c.status === 'Abandoned').length }, { value: 'outbox', label: 'Messages sent', count: outbox.length }, { value: 'optouts', label: 'Unsubscribed', count: optOuts.length }]} /></div>

      {tab === 'carts' && (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b border-line text-left text-slate"><tr>{['Checkout', 'Shopper', 'Cart', 'Last active', 'Nudges', 'Status'].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {recent.map((c) => (
                <tr key={c.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-3 font-semibold">{c.id}</td>
                  <td className="px-4 py-3">{c.name || '—'}<span className="block text-xs text-slate">{c.email}</span></td>
                  <td className="px-4 py-3"><span className="num">${c.subtotal.toFixed(2)}</span><span className="block max-w-[220px] truncate text-xs text-slate">{c.items.map((i) => i.title).join(', ')}</span></td>
                  <td className="px-4 py-3 text-slate">{fmtAgo(c.updatedAt)}</td>
                  <td className="px-4 py-3"><span className="flex flex-wrap gap-1">{c.nudges.length ? c.nudges.map((n, i) => <span key={i} title={`Step ${n.step} by ${n.channel}: ${n.status}${n.status === 'Scheduled' ? ` for ${fmtDateTime(n.dueAt)}` : ''}${n.clicked ? ', clicked' : ''}${n.reason ? ` (${n.reason})` : ''}`} className={clsx('inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-[11px] font-semibold', n.status === 'Sent' ? (n.clicked ? 'bg-ok/15 text-ok' : 'bg-wine-light text-wine') : n.status === 'Scheduled' ? 'border border-dashed border-line text-slate' : 'bg-mist text-slate line-through')}>{n.channel === 'email' ? <Mail className="h-3 w-3" /> : <MessageCircle className="h-3 w-3" />}{n.step}</span>) : <span className="text-xs text-slate">{c.consent.email || c.consent.whatsapp ? 'Waiting' : 'No consent'}</span>}</span></td>
                  <td className="px-4 py-3"><Badge tone={TONE[c.status]} dot>{c.status}</Badge>{c.orderId && <span className="block text-xs text-slate">{c.orderId}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-line px-4 py-3 text-xs text-slate">Filled = sent, green = clicked, dashed = scheduled, struck through = cancelled because they bought or unsubscribed.</p>
        </div>
      )}
      {tab === 'outbox' && (
        <ul className="card mt-4 divide-y divide-line">
          {outbox.length ? outbox.map((m) => (
            <li key={m.id}><button onClick={() => setView(m)} className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm hover:bg-mist/60">
              <span className={clsx('grid h-8 w-8 shrink-0 place-items-center rounded-lg', m.channel === 'email' ? 'bg-wine-light text-wine' : 'bg-ok/10 text-ok')}>{m.channel === 'email' ? <Mail className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />}</span>
              <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{m.subject}</span><span className="block truncate text-xs text-slate">{m.to} · {m.kind === 'recovery' ? `Cart recovery, step ${m.step}` : 'Order update'} · {m.ref}</span></span>
              <span className="shrink-0 text-right text-xs"><span className={m.status === 'Sent' ? 'text-ok' : 'text-warn'}>{m.status}</span><span className="block text-slate">{fmtAgo(m.at)}</span></span>
              <ExternalLink className="h-4 w-4 shrink-0 text-slate" />
            </button></li>
          )) : <li className="p-6"><Empty title="No messages yet" /></li>}
        </ul>
      )}
      {tab === 'optouts' && (
        <div className="card mt-4 p-5">
          {optOuts.length ? <ul className="divide-y divide-line">{optOuts.map((o) => <li key={o.channel + o.to} className="flex items-center gap-3 py-2.5 text-sm"><Ban className="h-4 w-4 text-bad" /><span className="flex-1 font-semibold">{o.to}</span><span className="text-slate">{o.channel === 'email' ? 'Email' : 'WhatsApp'} · {fmtDateTime(o.at)}</span></li>)}</ul>
            : <Empty title="Nobody has unsubscribed" text="People who unsubscribe or reply STOP show here and are skipped by every flow." />}
        </div>
      )}
      <MessageView m={view} onClose={() => setView(null)} />
    </div>
  )
}
