import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import clsx from 'clsx'
import { MessageCircle, X, Send, ShoppingBag, ShieldCheck, Headset, Package, Check } from 'lucide-react'
import { useShop } from '../store'
import { productByHandle, colorOf, BRAND } from '../data/catalog'
import { Photo, price } from './product'
import { FULFILMENT } from '../data/seed'

const GREETING = { from: 'bot', text: `Hi, I’m the ${BRAND.short} shopping assistant. Tell me what it’s for, your budget or your size and I’ll find the right piece. I can also help with sizing, shipping, returns and orders.`, chips: ['Something for rain under $150', 'Warm layer for winter', 'Gift under $80', 'Track my order'] }

// A recommended product inside the chat: pick a size and add it to the cart without leaving the conversation.
function ChatProduct({ rec }) {
  const p = productByHandle(rec.handle)
  const inventory = useShop((s) => s.inventory)
  const { addToCart, toast } = useShop()
  const color = rec.color && p.colors.some((c) => c.name === rec.color) ? rec.color : (p.colors.find((c) => p.variants.some((v) => v.color === c.name && inventory[v.id] > 0)) || p.colors[0]).name
  const options = p.variants.filter((v) => v.color === color)
  const pre = options.find((v) => v.size === rec.size && inventory[v.id] > 0)
  const [vid, setVid] = useState(pre?.id || (options.length === 1 ? options[0].id : ''))
  const [added, setAdded] = useState(false)
  const add = () => {
    if (!vid) return toast('Pick a size first', 'warn')
    const r = addToCart(vid, 1, { assisted: true, open: false })
    if (!r.ok) return toast(r.error, 'warn')
    setAdded(true); toast(`${p.title} added to your cart`)
  }
  return (
    <div className="rounded-xl border border-line bg-paper p-2.5">
      <div className="flex gap-2.5">
        <Link to={`/products/${p.handle}?color=${encodeURIComponent(color)}`} className="shrink-0 overflow-hidden rounded-lg"><Photo id={colorOf(p, color).images[0]} alt={`${p.title} in ${color}`} w={160} h={190} className="h-[76px] w-[64px]" /></Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2"><Link to={`/products/${p.handle}?color=${encodeURIComponent(color)}`} className="text-sm font-semibold leading-tight hover:underline">{p.title}</Link><span className="shrink-0 text-sm font-semibold num">{price(p.price)}</span></div>
          <p className="text-xs text-slate">{color}{rec.why ? ` · ${rec.why}` : ''}</p>
          {options.length > 1 && (
            <div className="mt-1.5 flex flex-wrap gap-1" role="radiogroup" aria-label={`Size for ${p.title}`}>
              {options.map((v) => { const out = !(inventory[v.id] > 0); return <button key={v.id} type="button" role="radio" aria-checked={vid === v.id} disabled={out} onClick={() => { setVid(v.id); setAdded(false) }} className={clsx('h-7 min-w-8 rounded-md border px-1.5 text-xs font-semibold', vid === v.id ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink/40', out && 'line-through opacity-40')}>{v.size}</button> })}
            </div>
          )}
        </div>
      </div>
      <button onClick={add} className={clsx('btn btn-sm mt-2 w-full', added ? 'bg-ok/10 text-ok' : 'btn-primary')}>{added ? <><Check className="h-4 w-4" />Added · add another</> : <><ShoppingBag className="h-4 w-4" />Add to cart</>}</button>
    </div>
  )
}

function OrderLookup({ initial }) {
  const trackOrder = useShop((s) => s.trackOrder)
  const [id, setId] = useState(typeof initial === 'string' ? initial : '')
  const [email, setEmail] = useState('')
  const [res, setRes] = useState(null)
  if (res?.ok) {
    const o = res.order
    const step = FULFILMENT.indexOf(o.status)
    return (
      <div className="rounded-xl border border-line bg-paper p-3 text-sm">
        <p className="flex items-center justify-between"><span className="font-semibold">{o.id}</span><span className="rounded-md bg-wine-light px-2 py-0.5 text-xs font-semibold text-wine">{o.status}</span></p>
        <div className="mt-2 flex gap-1" aria-hidden>{FULFILMENT.map((s, i) => <span key={s} className={clsx('h-1.5 flex-1 rounded-full', i <= step ? 'bg-wine' : 'bg-line')} />)}</div>
        <p className="mt-2 text-slate">{o.carrier ? `${o.carrier} · ${o.tracking}` : 'Tracking number arrives when it ships.'}</p>
        <Link to={`/track?order=${o.id}&email=${encodeURIComponent(o.email)}`} className="mt-2 inline-block font-semibold text-wine underline underline-offset-2">See full tracking</Link>
      </div>
    )
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); setRes(trackOrder(id, email)) }} className="space-y-2 rounded-xl border border-line bg-paper p-3">
      <p className="flex items-center gap-1.5 text-sm font-semibold"><Package className="h-4 w-4 text-wine" />Find your order</p>
      <label className="sr-only" htmlFor="cl-id">Order number</label><input id="cl-id" value={id} onChange={(e) => setId(e.target.value)} placeholder="Order number, e.g. TW-10044" className="field h-9 text-sm" required />
      <label className="sr-only" htmlFor="cl-em">Email</label><input id="cl-em" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email used at checkout" className="field h-9 text-sm" required />
      {res?.error && <p className="text-xs text-bad" role="alert">{res.error}</p>}
      <button className="btn btn-primary btn-sm w-full">Look up</button>
    </form>
  )
}

function Escalate({ onDone }) {
  const escalate = useShop((s) => s.escalate)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  return (
    <form onSubmit={(e) => { e.preventDefault(); escalate({ name, email }); onDone() }} className="space-y-2 rounded-xl border border-line bg-paper p-3">
      <p className="flex items-center gap-1.5 text-sm font-semibold"><Headset className="h-4 w-4 text-wine" />Chat with our team</p>
      <p className="text-xs text-slate">They’ll see this conversation. Usual reply time is under 15 minutes, 8 am–8 pm PT.</p>
      <label className="sr-only" htmlFor="es-n">Your name</label><input id="es-n" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="field h-9 text-sm" required />
      <label className="sr-only" htmlFor="es-e">Email</label><input id="es-e" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email, in case we get cut off" className="field h-9 text-sm" required />
      <button className="btn btn-wine btn-sm w-full">Connect me</button>
    </form>
  )
}

export default function ChatWidget() {
  const open = useShop((s) => s.chatOpen)
  const setOpen = useShop((s) => s.setChatOpen)
  const chatId = useShop((s) => s.chatId)
  const chat = useShop((s) => s.chats.find((c) => c.id === s.chatId))
  const ticket = useShop((s) => (chat?.ticketId ? s.tickets.find((t) => t.id === chat.ticketId) : null))
  const { chatSend, customerToTicket } = useShop()
  const loc = useLocation()
  const here = loc.pathname.startsWith('/products/') ? loc.pathname.split('/')[2] : null
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const [pending, setPending] = useState('')
  const [form, setForm] = useState(null) // 'escalate'
  const end = useRef(null)
  const messages = useMemo(() => [GREETING, ...(chat?.messages || [])], [chat])
  const live = !!chat?.ticketId
  const unread = !open && messages.at(-1)?.from === 'agent'
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [messages.length, typing, form, open])
  const send = (t) => {
    const msg = (t ?? text).trim()
    if (!msg || typing) return
    setText('')
    if (live) return customerToTicket(msg)
    setTyping(true); setPending(msg)
    setTimeout(() => {
      const res = chatSend(msg, { product: here })
      setTyping(false); setPending('')
      if (res.escalate) setForm('escalate')
    }, 450 + Math.min(700, msg.length * 12))
  }
  // Optimistic customer bubble while the assistant "types"
  const shown = pending ? [...messages, { from: 'customer', text: pending }] : messages
  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)} className={clsx('fixed right-5 z-50 flex h-14 items-center', here ? 'bottom-[92px] sm:bottom-5' : 'bottom-5', ' gap-2 rounded-full bg-ink pl-4 pr-5 text-white shadow-float transition-transform hover:-translate-y-0.5')} aria-label="Open shopping assistant">
          <MessageCircle className="h-5 w-5" /><span className="text-[15px] font-semibold max-sm:hidden">Ask us anything</span>
          {unread && <span className="absolute right-1 top-1 h-3 w-3 rounded-full bg-rose ring-2 ring-ink" aria-label="New reply" />}
        </button>
      )}
      {open && (
        <section className="fixed inset-x-0 bottom-0 z-[55] flex h-[85dvh] flex-col overflow-hidden rounded-t-2xl border border-line bg-page shadow-float animate-rise sm:inset-x-auto sm:bottom-5 sm:right-5 sm:h-[min(640px,calc(100dvh-40px))] sm:w-[390px] sm:rounded-2xl" aria-label="Shopping assistant" role="dialog">
          <header className="flex items-center gap-3 bg-ink px-4 py-3 text-white">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-rose/90 text-ink">{live ? <Headset className="h-5 w-5" /> : <MessageCircle className="h-5 w-5" />}</span>
            <div className="flex-1"><p className="font-semibold leading-tight">{live ? `${BRAND.short} support` : 'Shopping assistant'}</p><p className="text-xs text-white/65">{live ? (ticket?.status === 'Resolved' ? 'Marked as resolved' : `Ticket ${chat.ticketId} · a person will reply here`) : 'Replies instantly, any time'}</p></div>
            <button onClick={() => setOpen(false)} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10" aria-label="Close assistant"><X className="h-5 w-5" /></button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto px-3.5 py-4" aria-live="polite">
            {shown.map((m, i) => {
              if (m.from === 'system') return <p key={i} className="mx-4 rounded-lg bg-wine-light/60 px-3 py-2 text-center text-xs text-wine">{m.text}</p>
              if (m.from === 'customer') return <div key={i} className="flex justify-end"><p className={clsx('max-w-[82%] rounded-2xl rounded-br-md bg-wine px-3.5 py-2 text-[15px] text-white')}>{m.text}</p></div>
              const lastBot = i === shown.length - 1 && !pending
              return (
                <div key={i} className="max-w-[92%] space-y-2">
                  {m.from === 'agent' && <p className="text-xs font-semibold text-slate">{m.name} · support team</p>}
                  <p className={clsx('rounded-2xl rounded-bl-md px-3.5 py-2 text-[15px] leading-relaxed', m.from === 'agent' ? 'bg-wine-light text-ink' : 'bg-paper border border-line')}>{m.text}</p>
                  {m.source && <p className="flex items-center gap-1 text-[11px] text-slate"><ShieldCheck className="h-3.5 w-3.5 text-ok" />From our {m.source.toLowerCase()} policy</p>}
                  {m.products?.length > 0 && <div className="space-y-2">{m.products.map((r) => <ChatProduct key={r.handle} rec={r} />)}</div>}
                  {m.orderLookup && lastBot && <OrderLookup initial={m.orderLookup} />}
                  {lastBot && !live && !form && (m.chips?.length || m.offerHuman) && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {(m.chips || []).map((c) => <button key={c} onClick={() => (c === 'Track my order' ? send('Where is my order?') : c === 'Talk to a person' ? setForm('escalate') : send(c))} className="rounded-full border border-line bg-paper px-3 py-1.5 text-[13px] font-medium hover:border-wine hover:text-wine">{c}</button>)}
                      {m.offerHuman && !(m.chips || []).includes('Talk to a person') && <button onClick={() => setForm('escalate')} className="inline-flex items-center gap-1 rounded-full border border-wine/40 bg-paper px-3 py-1.5 text-[13px] font-semibold text-wine hover:bg-wine-light"><Headset className="h-3.5 w-3.5" />Talk to a person</button>}
                    </div>
                  )}
                </div>
              )
            })}
            {typing && <div className="flex w-16 gap-1 rounded-2xl rounded-bl-md border border-line bg-paper px-3.5 py-3" role="status" aria-label="Assistant is typing">{[0, 1, 2].map((d) => <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-slate/60" style={{ animationDelay: `${d * 120}ms` }} />)}</div>}
            {form === 'escalate' && !live && <Escalate onDone={() => setForm(null)} />}
            <div ref={end} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send() }} className="flex items-center gap-2 border-t border-line bg-paper p-2.5">
            <label htmlFor="chat-in" className="sr-only">Message</label>
            <input id="chat-in" value={text} onChange={(e) => setText(e.target.value)} placeholder={live ? 'Message our team…' : here ? `Ask about the ${productByHandle(here)?.title || 'product'}…` : 'Ask about fit, shipping, a gift…'} className="field h-11 flex-1 rounded-full border-transparent bg-mist" autoComplete="off" />
            <button className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink text-white disabled:opacity-40" disabled={!text.trim() || typing} aria-label="Send"><Send className="h-4 w-4" /></button>
          </form>
          {!live && !chatId && <p className="bg-paper pb-2 text-center text-[11px] text-slate">Answers come from our catalog and store policies. A person is one tap away.</p>}
        </section>
      )}
    </>
  )
}
