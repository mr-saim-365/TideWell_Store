import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { makeSeed, FULFILMENT, CARRIERS } from './data/seed'
import { PRODUCTS, variantById, img, colorOf, DISCOUNTS, SHIPPING_RATES, BRAND } from './data/catalog'
import { reply, topicLabel } from './lib/assistant'

/*
  One store for the storefront, the assistant, recovery flows and the admin dashboard.
  Persisted in this browser; other tabs stay in sync via the storage event (see App.jsx).
*/
const now = () => new Date().toISOString()
const tid = () => Math.random().toString(36).slice(2, 9)
const next = (s, k, f) => [f(s.counters[k]), { ...s.counters, [k]: s.counters[k] + 1 }]
// Timing for recovery nudges and order updates. Fast timing (minutes) is for testing the flows end to end.
export const TIMING = {
  fast: { abandonAfter: 60e3, nudges: [1, 3, 6].map((m) => m * 60e3), step: 90e3, label: 'Minutes (testing)' },
  standard: { abandonAfter: 30 * 60e3, nudges: [1, 24, 72].map((h) => h * 36e5), step: 20 * 36e5, label: 'Hours (live)' },
}
export const NUDGE_COPY = [
  { title: 'Reminder', desc: 'Your cart is saved, with a link back' },
  { title: 'Low stock and social proof', desc: 'Low stock on their size, plus what other buyers say about fit' },
  { title: 'Incentive', desc: '10% off with COMEBACK10, valid 48 hours' },
]

export const lineView = (item) => {
  const hit = variantById(item.variantId)
  if (!hit) return null
  const { product: p, variant: v } = hit
  return { ...item, product: p, variant: v, title: p.title, color: v.color, size: v.size, price: p.price, image: img(colorOf(p, v.color).images[0], 300, 360), handle: p.handle }
}
export function cartTotals(items, code, method = 'standard') {
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
  const d = code && DISCOUNTS[code] ? Math.round(subtotal * DISCOUNTS[code].pct) / 100 : 0
  const free = subtotal - d >= BRAND.freeShipping
  const rate = SHIPPING_RATES.find((r) => r.id === method) || SHIPPING_RATES[0]
  const shipping = method === 'standard' && free ? 0 : rate.price
  return { subtotal, discount: d, shipping, total: Math.round((subtotal - d + shipping) * 100) / 100, free, toFree: Math.max(0, BRAND.freeShipping - (subtotal - d)) }
}

export const useShop = create(persist((set, get) => ({
  ...makeSeed(),
  cart: { items: [], code: null, assisted: false, recoveryToken: null },
  cartOpen: false,
  checkoutId: null,
  chatId: null,
  chatOpen: false,
  toasts: [],

  toast: (text, tone = 'ok') => { const id = tid(); set((s) => ({ toasts: [...s.toasts, { id, text, tone }] })); setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3800) },
  reset: () => set({ ...makeSeed(), cart: { items: [], code: null, assisted: false, recoveryToken: null }, checkoutId: null, chatId: null, toasts: [] }),
  timing: () => (get().settings.fastTiming ? TIMING.fast : TIMING.standard),
  setSetting: (k, v) => set((s) => ({ settings: { ...s.settings, [k]: v } })),

  // ---------- cart ----------
  setCartOpen: (cartOpen) => set({ cartOpen }),
  addToCart: (variantId, qty = 1, opts = {}) => {
    const s = get()
    const stock = s.inventory[variantId] ?? 0
    const inCart = s.cart.items.find((i) => i.variantId === variantId)?.qty || 0
    if (stock <= 0) return { ok: false, error: 'That size is sold out.' }
    if (inCart + qty > stock) return { ok: false, error: `Only ${stock} left in this size.` }
    const items = inCart ? s.cart.items.map((i) => (i.variantId === variantId ? { ...i, qty: i.qty + qty } : i)) : [...s.cart.items, { variantId, qty }]
    set({ cart: { ...s.cart, items, assisted: s.cart.assisted || !!opts.assisted }, cartOpen: opts.open !== false })
    get().touchCheckout()
    return { ok: true }
  },
  setQty: (variantId, qty) => {
    const s = get()
    const stock = s.inventory[variantId] ?? 0
    if (qty > stock) return { ok: false, error: `Only ${stock} left.` }
    set({ cart: { ...s.cart, items: qty <= 0 ? s.cart.items.filter((i) => i.variantId !== variantId) : s.cart.items.map((i) => (i.variantId === variantId ? { ...i, qty } : i)) } })
    get().touchCheckout()
    return { ok: true }
  },
  swapVariant: (fromId, toId) => {
    const s = get()
    if ((s.inventory[toId] ?? 0) <= 0) return { ok: false, error: 'That option is sold out.' }
    const q = s.cart.items.find((i) => i.variantId === fromId)?.qty || 1
    const items = s.cart.items.filter((i) => i.variantId !== fromId && i.variantId !== toId)
    const idx = s.cart.items.findIndex((i) => i.variantId === fromId)
    items.splice(idx, 0, { variantId: toId, qty: Math.min(q, s.inventory[toId]) })
    set({ cart: { ...s.cart, items } })
    return { ok: true }
  },
  applyCode: (code) => {
    const c = code.trim().toUpperCase()
    if (!DISCOUNTS[c]) return { ok: false, error: 'That code isn’t valid.' }
    set((s) => ({ cart: { ...s.cart, code: c } }))
    return { ok: true, label: DISCOUNTS[c].label }
  },
  removeCode: () => set((s) => ({ cart: { ...s.cart, code: null } })),

  // ---------- checkout & recovery ----------
  // Keeps the open checkout in step with the cart once the shopper has given an email.
  touchCheckout: () => {
    const s = get()
    if (!s.checkoutId) return
    const items = s.cart.items.map(lineView).filter(Boolean).map(({ variantId, qty, handle, title, color, size, price, image }) => ({ variantId, qty, handle, title, color, size, price, image }))
    set({ checkouts: s.checkouts.map((c) => (c.id === s.checkoutId && ['Open', 'Abandoned'].includes(c.status) ? { ...c, items, ...cartTotals(items, s.cart.code), updatedAt: now(), status: 'Open', nudges: c.status === 'Abandoned' ? c.nudges.map((n) => (n.status === 'Scheduled' ? { ...n, status: 'Cancelled' } : n)) : c.nudges } : c)) })
  },
  saveContact: ({ email, phone, name, consentEmail, consentWhatsapp }) => {
    const s = get()
    const items = s.cart.items.map(lineView).filter(Boolean).map(({ variantId, qty, handle, title, color, size, price, image }) => ({ variantId, qty, handle, title, color, size, price, image }))
    const base = { email: email.trim().toLowerCase(), phone: phone?.trim() || '', name: name?.trim() || '', items, ...cartTotals(items, s.cart.code), updatedAt: now(), consent: { email: !!consentEmail, whatsapp: !!consentWhatsapp && !!phone?.trim() } }
    const existing = s.checkoutId && s.checkouts.find((c) => c.id === s.checkoutId && ['Open', 'Abandoned'].includes(c.status))
    if (existing) { set({ checkouts: s.checkouts.map((c) => (c.id === existing.id ? { ...c, ...base, status: 'Open', nudges: c.nudges.map((n) => (n.status === 'Scheduled' ? { ...n, status: 'Cancelled' } : n)) } : c)) }); return existing.id }
    const [id, counters] = next(s, 'ck', (n) => `CK-${n}`)
    set({ checkouts: [{ id, token: `rc${tid()}${tid()}`, ...base, startedAt: now(), status: 'Open', nudges: [], orderId: null, recoveryOf: s.cart.recoveryToken }, ...s.checkouts], checkoutId: id, counters })
    return id
  },
  // While the checkout page is open and visible, the shopper is still active: don't count it as abandoned.
  heartbeat: () => {
    const s = get()
    if (!s.checkoutId || document.visibilityState !== 'visible') return
    set({ checkouts: s.checkouts.map((c) => (c.id === s.checkoutId && c.status === 'Open' ? { ...c, updatedAt: now() } : c)) })
  },
  recover: (token) => {
    const s = get()
    const c = s.checkouts.find((x) => x.token === token)
    if (!c) return { ok: false, error: 'This cart link has expired.' }
    if (c.status === 'Recovered' || c.status === 'Completed') return { ok: false, error: 'This order has already been placed.', orderId: c.orderId }
    const items = c.items.filter((i) => (s.inventory[i.variantId] ?? 0) > 0).map((i) => ({ variantId: i.variantId, qty: Math.min(i.qty, s.inventory[i.variantId]) }))
    const incentive = c.nudges.some((n) => n.step === 3 && n.status === 'Sent')
    const last = [...c.nudges].filter((n) => n.status === 'Sent').sort((a, b) => b.step - a.step)[0]
    set({ cart: { items, code: incentive ? 'COMEBACK10' : s.cart.code, assisted: s.cart.assisted, recoveryToken: token }, checkoutId: c.id, checkouts: s.checkouts.map((x) => (x.id === c.id ? { ...x, nudges: x.nudges.map((n) => (last && n.step === last.step && n.channel === last.channel ? { ...n, clicked: true } : n)) } : x)) })
    return { ok: true, checkout: c, incentive, missing: c.items.length - items.length }
  },
  placeOrder: (d) => {
    const s = get()
    const lines = s.cart.items.map(lineView).filter(Boolean)
    if (!lines.length) return { ok: false, error: 'Your cart is empty.' }
    for (const l of lines) if ((s.inventory[l.variantId] ?? 0) < l.qty) return { ok: false, error: `${l.title} (${l.color} ${l.size}) just sold out. Please update your cart.` }
    const t = cartTotals(lines, s.cart.code, d.shippingMethod)
    const [id, counters] = next(s, 'order', (n) => `TW-${n}`)
    const ck = s.checkouts.find((c) => c.id === s.checkoutId)
    const recovered = ck && (ck.status === 'Abandoned' || ck.nudges.some((n) => n.status === 'Sent')) ? ck.id : null
    const order = {
      id, name: d.name.trim(), email: d.email.trim().toLowerCase(), phone: d.phone?.trim() || '', address: d.address, items: lines.map(({ variantId, qty, handle, title, color, size, price, image }) => ({ variantId, qty, handle, title, color, size, price, image })),
      ...t, discountCode: s.cart.code, shippingMethod: d.shippingMethod, payment: d.payment, createdAt: now(), status: 'Confirmed', timeline: [{ status: 'Confirmed', at: now() }], carrier: null, tracking: null,
      consent: { email: !!d.consentEmail, whatsapp: !!d.consentWhatsapp && !!d.phone?.trim() }, assisted: s.cart.assisted, recoveredFrom: recovered, autoAdvance: true, nextAt: Date.now() + get().timing().step,
    }
    const inventory = { ...s.inventory }
    lines.forEach((l) => { inventory[l.variantId] -= l.qty })
    const checkouts = ck ? s.checkouts.map((c) => (c.id === ck.id ? { ...c, status: recovered ? 'Recovered' : 'Completed', orderId: id, nudges: c.nudges.map((n) => (n.status === 'Scheduled' ? { ...n, status: 'Cancelled' } : n)) } : c)) : s.checkouts
    set({ orders: [order, ...s.orders], inventory, checkouts, counters, cart: { items: [], code: null, assisted: false, recoveryToken: null }, checkoutId: null })
    get().notify(order, 'Confirmed')
    // chats that led to this order count as assisted conversions
    if (s.chatId) set((x) => ({ chats: x.chats.map((c) => (c.id === s.chatId ? { ...c, orderId: id } : c)) }))
    return { ok: true, order }
  },

  // ---------- messages (email / WhatsApp) ----------
  optedOut: (channel, to) => get().optOuts.some((o) => o.channel === channel && o.to === to),
  sendMessage: (m) => {
    const s = get()
    const [id, counters] = next(s, 'msg', (n) => `MSG-${n}`)
    const out = get().optedOut(m.channel, m.to)
    set({ messages: [{ id, ...m, at: now(), status: out ? 'Skipped' : 'Sent', reason: out ? 'Unsubscribed' : undefined }, ...s.messages].slice(0, 600), counters })
    return !out
  },
  notify: (order, status) => {
    const first = order.name.split(' ')[0]
    const copy = {
      Confirmed: [`Order ${order.id} confirmed`, `Thanks ${first}! We’ve got your order of ${order.items.reduce((a, i) => a + i.qty, 0)} item(s), $${order.total.toFixed(2)}. We’ll let you know when it ships.`],
      Packed: [`${order.id} is packed`, `Good news ${first}, your order is packed and waiting for the courier.`],
      Shipped: [`${order.id} has shipped`, `Your order is on its way with ${order.carrier}. Tracking: ${order.tracking}.`],
      'Out for delivery': [`${order.id} is out for delivery`, `Your parcel is out for delivery today, ${first}.`],
      Delivered: [`${order.id} was delivered`, `Your order has been delivered. Not quite right? Exchanges are free for 30 days.`],
    }[status]
    if (!copy) return
    const link = `/track?order=${order.id}&email=${encodeURIComponent(order.email)}`
    if (order.consent.email) get().sendMessage({ channel: 'email', to: order.email, kind: 'order', ref: order.id, subject: copy[0], body: copy[1], link })
    if (order.consent.whatsapp && order.phone) get().sendMessage({ channel: 'whatsapp', to: order.phone, kind: 'order', ref: order.id, subject: copy[0], body: `${BRAND.short}: ${copy[1]} Track: ${link}\nReply STOP to opt out.`, link })
  },
  unsubscribe: (channel, to) => {
    const s = get()
    if (s.optOuts.some((o) => o.channel === channel && o.to === to)) return
    set({ optOuts: [...s.optOuts, { channel, to, at: now() }], checkouts: s.checkouts.map((c) => ({ ...c, nudges: c.nudges.map((n) => (n.status === 'Scheduled' && n.channel === channel && (channel === 'email' ? c.email === to : c.phone === to) ? { ...n, status: 'Cancelled', reason: 'Unsubscribed' } : n)) })) })
  },
  setOrderConsent: (orderId, email, consent) => {
    const s = get()
    const o = s.orders.find((x) => x.id === orderId && x.email === email)
    if (!o) return { ok: false }
    if (consent.whatsapp && !(consent.phone || o.phone)) return { ok: false, error: 'Add a mobile number for WhatsApp updates.' }
    set({ orders: s.orders.map((x) => (x.id === orderId ? { ...x, phone: consent.phone ?? x.phone, consent: { email: consent.email, whatsapp: consent.whatsapp } } : x)), optOuts: s.optOuts.filter((x) => !((consent.email && x.channel === 'email' && x.to === o.email) || (consent.whatsapp && x.channel === 'whatsapp' && x.to === (consent.phone || o.phone)))) })
    return { ok: true }
  },
  trackOrder: (id, email) => {
    const o = get().orders.find((x) => x.id.toLowerCase() === id.trim().toLowerCase())
    if (!o || o.email !== email.trim().toLowerCase()) return { ok: false, error: 'We couldn’t find an order with that number and email. Check both and try again.' }
    return { ok: true, order: o }
  },

  // Runs every few seconds from App.jsx: abandonment, nudges and order progress.
  tick: () => {
    const s = get(), T = get().timing(), t = Date.now()
    let checkouts = s.checkouts, changed = false
    const sends = []
    checkouts = checkouts.map((c) => {
      if (c.status === 'Open' && c.items.length && t - new Date(c.updatedAt) > T.abandonAfter ) {
        changed = true
        const nudges = T.nudges.flatMap((ms, i) => ['email', 'whatsapp'].filter((ch) => c.consent[ch] && !get().optedOut(ch, ch === 'email' ? c.email : c.phone)).map((ch) => ({ step: i + 1, channel: ch, dueAt: new Date(new Date(c.updatedAt).getTime() + ms).toISOString(), sentAt: null, status: 'Scheduled', clicked: false })))
        return { ...c, status: 'Abandoned', abandonedAt: now(), nudges }
      }
      if (c.status === 'Abandoned' && c.nudges.some((n) => n.status === 'Scheduled' && new Date(n.dueAt) <= t)) {
        changed = true
        return { ...c, nudges: c.nudges.map((n) => { if (n.status !== 'Scheduled' || new Date(n.dueAt) > t) return n; sends.push({ c, n }); return { ...n, status: 'Sent', sentAt: now() } }) }
      }
      return c
    })
    if (changed) set({ checkouts })
    sends.forEach(({ c, n }) => {
      const first = c.name ? c.name.split(' ')[0] : 'there'
      const lead = c.items[0]
      const low = c.items.map((i) => ({ i, left: get().inventory[i.variantId] })).find((x) => x.left <= 5)
      const link = `/recover/${c.token}`
      const body = [
        `Hi ${first}, you left ${lead.title} (${lead.color}, ${lead.size})${c.items.length > 1 ? ` and ${c.items.length - 1} more` : ''} in your cart. We’ve saved it for you.`,
        low ? `Heads up ${first}: only ${low.left} left of ${low.i.title} in ${low.i.color} ${low.i.size}. Buyers say it fits true to its size guide.` : `Still thinking it over, ${first}? Most people your size go with their usual size in ${lead.title}. Free exchanges if it’s not right.`,
        `Last call, ${first}: here’s 10% off with COMEBACK10. It’s already applied when you return to your cart, valid 48 hours.`,
      ][n.step - 1]
      const subject = [`You left something behind`, low ? `Almost gone: ${low.i.title}` : `Still deciding on ${lead.title}?`, `10% off your cart, ${first}`][n.step - 1]
      get().sendMessage({ channel: n.channel, to: n.channel === 'email' ? c.email : c.phone, kind: 'recovery', ref: c.id, step: n.step, subject, body: n.channel === 'whatsapp' ? `${BRAND.short}: ${body} ${link}\nReply STOP to opt out.` : body, link })
    })
    // order progress for orders placed in this browser
    const due = get().orders.filter((o) => o.autoAdvance && o.status !== 'Delivered' && o.nextAt && o.nextAt <= t)
    due.forEach((o) => get().advanceOrder(o.id, 'auto'))
  },
  advanceOrder: (id, by) => {
    const s = get()
    const o = s.orders.find((x) => x.id === id)
    const i = FULFILMENT.indexOf(o.status)
    if (i >= FULFILMENT.length - 1) return { ok: false }
    const status = FULFILMENT[i + 1]
    const extra = status === 'Shipped' ? { carrier: o.carrier || CARRIERS[(id.charCodeAt(5) || 0) % 3], tracking: o.tracking || `1Z${Math.floor(1e5 + Math.random() * 9e5)}${Math.floor(1e7 + Math.random() * 9e7)}` } : {}
    const updated = { ...o, ...extra, status, timeline: [...o.timeline, { status, at: now(), by }], nextAt: status === 'Delivered' ? null : Date.now() + get().timing().step }
    set({ orders: s.orders.map((x) => (x.id === id ? updated : x)) })
    get().notify(updated, status)
    return { ok: true, status }
  },

  // ---------- assistant & support ----------
  setChatOpen: (chatOpen) => set({ chatOpen }),
  chatSend: (text, ctx = {}) => {
    const s = get()
    let chatId = s.chatId, chats = s.chats, counters = s.counters
    if (!chatId || !chats.find((c) => c.id === chatId)) { const [id, c2] = next(s, 'chat', (n) => `CH-${n}`); chatId = id; counters = c2; chats = [{ id, startedAt: now(), messages: [], ticketId: null, orderId: null }, ...chats] }
    const res = reply(text, ctx)
    const chat = chats.find((c) => c.id === chatId)
    const updated = { ...chat, messages: [...chat.messages, { from: 'customer', text, at: now() }, { from: 'bot', at: now(), ...res }] }
    set({ chats: chats.map((c) => (c.id === chatId ? updated : c)), chatId, counters, questions: [{ at: now(), topic: res.topic, text, resolved: res.resolved, gap: res.gap }, ...s.questions] })
    return res
  },
  escalate: ({ name, email }) => {
    const s = get()
    const chat = s.chats.find((c) => c.id === s.chatId)
    if (chat?.ticketId) return { ok: true, ticketId: chat.ticketId }
    const [id, counters] = next(s, 'tk', (n) => `TK-${n}`)
    const transcript = (chat?.messages || []).map((m) => ({ from: m.from, text: m.text, at: m.at }))
    const lastQ = [...(chat?.messages || [])].reverse().find((m) => m.from === 'customer' && !/human|person|agent/i.test(m.text))?.text
    const ticket = { id, chatId: chat?.id || null, name: name.trim(), email: email.trim().toLowerCase(), subject: lastQ ? lastQ.slice(0, 70) : 'Chat with support', createdAt: now(), status: 'Open', firstResponseMins: null, resolvedAt: null, messages: [...transcript, { from: 'bot', text: 'Connecting you with our support team now.', at: now() }] }
    set({ tickets: [ticket, ...s.tickets], counters, chats: s.chats.map((c) => (c.id === s.chatId ? { ...c, ticketId: id, messages: [...c.messages, { from: 'system', text: `You’re connected to the ${BRAND.short} support team (ticket ${id}). Someone will reply here, and we’ll also email ${email.trim()}.`, at: now() }] } : c)) })
    return { ok: true, ticketId: id }
  },
  customerToTicket: (text) => {
    const s = get()
    const chat = s.chats.find((c) => c.id === s.chatId)
    if (!chat?.ticketId) return
    set({ chats: s.chats.map((c) => (c.id === chat.id ? { ...c, messages: [...c.messages, { from: 'customer', text, at: now() }] } : c)), tickets: s.tickets.map((t) => (t.id === chat.ticketId ? { ...t, status: 'Open', messages: [...t.messages, { from: 'customer', text, at: now() }] } : t)) })
  },
  agentReply: (ticketId, text, by) => {
    const s = get()
    const t = s.tickets.find((x) => x.id === ticketId)
    const mins = t.firstResponseMins ?? Math.max(1, Math.round((Date.now() - new Date(t.createdAt)) / 60e3))
    set({ tickets: s.tickets.map((x) => (x.id === ticketId ? { ...x, firstResponseMins: mins, messages: [...x.messages, { from: 'agent', name: by, text, at: now() }] } : x)), chats: s.chats.map((c) => (c.id === t.chatId ? { ...c, messages: [...c.messages, { from: 'agent', name: by, text, at: now() }] } : c)) })
    get().sendMessage({ channel: 'email', to: t.email, kind: 'support', ref: ticketId, subject: `Re: ${t.subject}`, body: text })
  },
  setTicketStatus: (ticketId, status) => set((s) => ({ tickets: s.tickets.map((t) => (t.id === ticketId ? { ...t, status, resolvedAt: status === 'Resolved' ? now() : null } : t)) })),
  restock: (variantId, qty) => set((s) => ({ inventory: { ...s.inventory, [variantId]: (s.inventory[variantId] || 0) + qty } })),
}), {
  name: 'tidewell-v1',
  version: 1,
  storage: createJSONStorage(() => localStorage),
  partialize: ({ toasts, cartOpen, chatOpen, ...rest }) => rest,
}))

export { topicLabel, PRODUCTS }
