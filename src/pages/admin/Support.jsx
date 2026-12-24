import { useEffect, useMemo, useRef, useState } from 'react'
import clsx from 'clsx'
import { Send, CheckCircle2, RotateCcw, Bot } from 'lucide-react'
import { useShop } from '../../store'
import { useStaff } from '../../auth'
import { Badge, Pills, Empty, fmtAgo, fmtDateTime, Initials } from '../../components/ui'

const QUICK = ['Thanks for waiting! Let me check that for you now.', 'I’ve set up a free exchange. You’ll get a prepaid label by email within the hour.', 'I’ve updated the shipping address on your order.', 'Sorry about that. I’ve sent a replacement with express shipping at no charge.']

export default function Support() {
  const me = useStaff()
  const tickets = useShop((s) => s.tickets)
  const { agentReply, setTicketStatus, toast } = useShop()
  const [filter, setFilter] = useState('Open')
  const list = useMemo(() => tickets.filter((t) => filter === 'all' || t.status === filter), [tickets, filter])
  const [sel, setSel] = useState(null)
  const t = tickets.find((x) => x.id === (sel || list[0]?.id))
  const [text, setText] = useState('')
  const end = useRef(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [t?.messages.length, t?.id])
  const send = (e) => { e?.preventDefault(); if (!text.trim()) return; agentReply(t.id, text.trim(), me.name); setText('') }
  return (
    <div>
      <h1 className="text-3xl font-semibold">Support inbox</h1>
      <p className="mt-1 text-slate">Chats the assistant handed over. Your reply appears live in the shopper’s chat window and is emailed to them.</p>
      <div className="mt-5"><Pills label="Ticket status" value={filter} onChange={(v) => { setFilter(v); setSel(null) }} options={[{ value: 'Open', label: 'Open', count: tickets.filter((x) => x.status === 'Open').length }, { value: 'Resolved', label: 'Resolved' }, { value: 'all', label: 'All' }]} /></div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[340px_1fr]">
        <ul className="card max-h-[70vh] divide-y divide-line overflow-y-auto">
          {list.length ? list.map((x) => (
            <li key={x.id}><button onClick={() => setSel(x.id)} className={clsx('flex w-full gap-3 px-4 py-3 text-left hover:bg-mist/60', x.id === t?.id && 'bg-wine-light/50')}>
              <Initials name={x.name} size={34} />
              <span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="truncate font-semibold">{x.name}</span><span className="shrink-0 text-xs text-slate">{fmtAgo(x.messages.at(-1).at)}</span></span><span className="block truncate text-sm">{x.subject}</span><span className="block truncate text-xs text-slate">{x.messages.at(-1).text}</span></span>
            </button></li>
          )) : <li className="p-4"><Empty title="Inbox zero" text="No chats waiting for a reply." /></li>}
        </ul>
        {t ? (
          <section className="card flex max-h-[70vh] min-h-[460px] flex-col" aria-label={`Ticket ${t.id}`}>
            <header className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
              <div className="flex-1"><p className="font-semibold">{t.name} <span className="font-normal text-slate">· {t.email}</span></p><p className="text-xs text-slate">{t.id} · opened {fmtDateTime(t.createdAt)}{t.firstResponseMins != null && ` · first reply in ${t.firstResponseMins} min`}</p></div>
              <Badge tone={t.status === 'Open' ? 'amber' : 'green'} dot>{t.status}</Badge>
              {t.status === 'Open' ? <button onClick={() => { setTicketStatus(t.id, 'Resolved'); toast(`${t.id} resolved`) }} className="btn btn-outline btn-sm"><CheckCircle2 className="h-4 w-4" />Resolve</button> : <button onClick={() => setTicketStatus(t.id, 'Open')} className="btn btn-ghost btn-sm"><RotateCcw className="h-4 w-4" />Reopen</button>}
            </header>
            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {t.messages.map((m, i) => (
                <div key={i} className={clsx('flex', m.from === 'agent' ? 'justify-end' : 'justify-start')}>
                  <div className="max-w-[78%]">
                    <p className="mb-0.5 flex items-center gap-1 text-[11px] text-slate">{m.from === 'bot' && <Bot className="h-3 w-3" />}{m.from === 'agent' ? m.name : m.from === 'bot' ? 'Assistant' : t.name} · {fmtDateTime(m.at)}</p>
                    <p className={clsx('rounded-2xl px-3.5 py-2 text-[15px]', m.from === 'agent' ? 'bg-ink text-white' : m.from === 'bot' ? 'border border-line bg-mist/60' : 'border border-line bg-paper')}>{m.text}</p>
                  </div>
                </div>
              ))}
              <div ref={end} />
            </div>
            <div className="border-t border-line p-3">
              <div className="mb-2 flex gap-1.5 overflow-x-auto no-scrollbar">{QUICK.map((q) => <button key={q} onClick={() => setText(q)} className="chip shrink-0 text-xs hover:bg-wine-light">{q.slice(0, 38)}…</button>)}</div>
              <form onSubmit={send} className="flex gap-2"><label htmlFor="ag-in" className="sr-only">Reply</label><input id="ag-in" value={text} onChange={(e) => setText(e.target.value)} placeholder={`Reply to ${t.name.split(' ')[0]}…`} className="field" /><button disabled={!text.trim()} className="btn btn-primary"><Send className="h-4 w-4" />Send</button></form>
            </div>
          </section>
        ) : <div className="card grid place-items-center p-10"><Empty title="Select a conversation" /></div>}
      </div>
    </div>
  )
}
