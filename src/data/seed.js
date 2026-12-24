import { sha256 } from '../lib/sha256'
import { PRODUCTS } from './catalog'

/* 30 days of store history, generated from a fixed seed relative to "now". All people are fictional. */
export const DAY = 864e5
export const hashPw = (email, pw) => sha256(`${email.trim().toLowerCase()}|${pw}`)
export const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }

export const STAFF = [
  { id: 'U-1', name: 'Maya Lindqvist', email: 'owner@tidewell.example', pw: 'Harbor#2611', role: 'owner' },
  { id: 'U-2', name: 'Dev Raman', email: 'support@tidewell.example', pw: 'Lantern!4420', role: 'support' },
]
export const ROLE_LABEL = { owner: 'Store owner', support: 'Support agent' }

const FIRST = ['Jordan', 'Priya', 'Mateo', 'Hannah', 'Kenji', 'Amara', 'Lucas', 'Sofia', 'Noah', 'Leila', 'Owen', 'Zara', 'Ethan', 'Mina', 'Caleb', 'Ines', 'Rafael', 'Grace', 'Theo', 'Nadia', 'Samir', 'Chloe', 'Marcus', 'Yuki', 'Daniel', 'Aisha', 'Felix', 'Rosa', 'Ivan', 'Elena']
const LAST = ['Ellis', 'Shah', 'Alvarez', 'Becker', 'Mori', 'Okafor', 'Moreau', 'Rossi', 'Kim', 'Haddad', 'Price', 'Malik', 'Brooks', 'Park', 'Turner', 'Costa', 'Nguyen', 'Walsh', 'Fischer', 'Romero']
const CITIES = [['Portland', 'OR', '97205'], ['Seattle', 'WA', '98101'], ['Denver', 'CO', '80202'], ['Austin', 'TX', '78701'], ['Chicago', 'IL', '60601'], ['Brooklyn', 'NY', '11201'], ['Oakland', 'CA', '94612'], ['Minneapolis', 'MN', '55401'], ['Boston', 'MA', '02108'], ['Asheville', 'NC', '28801']]
const STREETS = ['Alder St', 'Burnside Ave', 'Maple Ct', 'Harbor Way', 'Elm St', 'Cedar Ln', 'Juniper Rd', 'Fremont Pl', 'Willow Ave', 'Ashby St']

export const FULFILMENT = ['Confirmed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered']
export const CARRIERS = ['UPS Ground', 'USPS Priority', 'FedEx Home']

const QUESTIONS = {
  shipping: ['How long does shipping take?', 'Do you ship to Canada?', 'Is shipping free?', 'When will my order arrive if I order today?', 'Do you have express shipping?'],
  returns: ['What is your return policy?', 'Can I exchange for a different size?', 'How long do refunds take?', 'Can I return sale items?'],
  sizing: ['What size hoodie should I get? I’m 6′0″', 'Does the knit run small?', 'Is the rain shell big enough for a sweater under it?', 'I’m 5′6″, which size tee?', 'Are the jeans true to size?'],
  order: ['Where is my order?', 'My package hasn’t arrived', 'Can I change my address?', 'Tracking says delivered but I don’t have it'],
  recommend: ['Something warm under $150', 'Waterproof jacket for hiking', 'Gift for my dad under $80', 'What goes with the chinos?', 'Best layer for travel'],
  discount: ['Do you have a discount code?', 'Any sales on?'],
  stock: ['Is the Rust hoodie back in stock in S?', 'When will the knit restock?'],
  human: ['Can I talk to a person?'],
}
const TOPIC_W = [['shipping', 22], ['returns', 15], ['sizing', 18], ['order', 14], ['recommend', 18], ['discount', 5], ['stock', 4], ['human', 4]]
const GAPS = [['Linen pieces', 'Do you have linen shirts?', 34], ['Shorts', 'Do you sell shorts?', 27], ['Kids sizes', 'Do you make this in kids sizes?', 15], ['Socks', 'Do you sell socks?', 12], ['Footwear', 'Any shoes or boots?', 10], ['More jean fits', 'Do you have a wide-leg jean?', 9], ['Winter accessories', 'Do you have beanies or scarves?', 8], ['Extended sizes', 'Do you go up to 3XL?', 6]]

export function makeSeed(now = Date.now()) {
  const r = mulberry(20261224)
  const pick = (a) => a[Math.floor(r() * a.length)]
  const int = (a, b) => Math.round(a + r() * (b - a))
  const iso = (t) => new Date(Math.min(t, now - 6e4)).toISOString()
  const today = new Date(now); today.setHours(0, 0, 0, 0); const T = today.getTime()
  const wpick = (ws) => { let x = r() * ws.reduce((s, w) => s + w[1], 0); for (const [k, w] of ws) { if ((x -= w) <= 0) return k } return ws[0][0] }
  const person = () => { const f = pick(FIRST), l = pick(LAST); const c = pick(CITIES); return { name: `${f} ${l}`, email: `${f}.${l}${int(1, 99)}@example.com`.toLowerCase(), phone: `+1 (${int(206, 971)}) 555-${String(int(100, 9999)).padStart(4, '0')}`, address: { line1: `${int(100, 4999)} ${pick(STREETS)}`, city: c[0], state: c[1], zip: c[2], country: 'United States' } } }
  const lineFor = (p, v, qty = 1) => ({ variantId: v.id, handle: p.handle, title: p.title, color: v.color, size: v.size, price: p.price, qty })
  const basket = () => {
    const n = r() < 0.6 ? 1 : r() < 0.8 ? 2 : 3
    const items = []
    for (let k = 0; k < n; k++) { const p = pick(PRODUCTS); const v = pick(p.variants); if (!items.some((i) => i.variantId === v.id)) items.push(lineFor(p, v, r() < 0.12 ? 2 : 1)) }
    return items
  }
  const totals = (items, code) => { const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0); const discount = code ? Math.round(subtotal * 0.1 * 100) / 100 : 0; const shipping = subtotal - discount >= 75 ? 0 : 6; return { subtotal, discount, shipping, total: Math.round((subtotal - discount + shipping) * 100) / 100 } }

  const staff = STAFF.map(({ pw, ...s }) => ({ ...s, passwordHash: hashPw(s.email, pw) }))
  const traffic = [], orders = [], questions = [], checkouts = [], tickets = [], messages = []
  let orderN = 10120, ckN = 5010, tkN = 310, msgN = 1

  for (let d = 29; d >= 0; d--) {
    const dayStart = T - d * DAY
    const weekend = [0, 6].includes(new Date(dayStart).getDay())
    const hoursSoFar = d === 0 ? Math.max(1, new Date(now).getHours()) : 24
    const frac = hoursSoFar / 24
    const sessions = Math.round((weekend ? int(820, 980) : int(560, 760)) * (1 + (29 - d) * 0.006) * frac)
    const nOrders = Math.round(sessions * (0.024 + r() * 0.008))
    traffic.push({ day: dayKey(dayStart), sessions, addToCart: Math.round(sessions * (0.085 + r() * 0.02)), checkouts: Math.round(sessions * (0.042 + r() * 0.01)), chats: Math.round(sessions * (0.07 + r() * 0.02)) })
    const at = () => (d === 0 ? now - (0.15 + r() * Math.max(0.5, Math.min(14, (now - dayStart) / 36e5 - 0.2))) * 36e5 : dayStart + (8 + r() * 15) * 36e5)
    for (let k = 0; k < nOrders; k++) {
      const who = person(), items = basket(), t0 = at(), age = (now - t0) / DAY
      const assisted = r() < 0.27
      const code = r() < 0.14 ? 'WELCOME10' : null
      const st = age > 5 ? 4 : age > 3.5 ? (r() < 0.6 ? 4 : 3) : age > 2 ? 2 : age > 0.8 ? 1 : 0
      const timeline = FULFILMENT.slice(0, st + 1).map((s, i) => ({ status: s, at: iso(t0 + [0, 0.35, 1.1, 2.6, 3.4][i] * DAY + i * 36e5) }))
      orders.push({ id: `TW-${orderN++}`, ...who, items, ...totals(items, code), discountCode: code, shippingMethod: 'standard', createdAt: iso(t0), status: FULFILMENT[st], timeline, carrier: st >= 2 ? pick(CARRIERS) : null, tracking: st >= 2 ? `1Z${int(100000, 999999)}${int(10000000, 99999999)}` : null, consent: { email: r() < 0.82, whatsapp: r() < 0.24 }, assisted, recoveredFrom: null, autoAdvance: false })
    }
    // assistant questions
    const nq = Math.round(sessions * 0.07 * (0.9 + r() * 0.3))
    for (let k = 0; k < nq; k++) {
      const topic = wpick(TOPIC_W)
      const resolved = topic === 'human' ? false : r() < ({ order: 0.86, recommend: 0.9 }[topic] || 0.95)
      questions.push({ at: iso(at()), topic, text: pick(QUESTIONS[topic]), resolved })
    }
    GAPS.forEach(([gap, text, total]) => { const n = Math.round((total / 30) * (0.5 + r())); for (let k = 0; k < n; k++) questions.push({ at: iso(at()), topic: 'recommend', text, resolved: false, gap }) })
    // abandoned checkouts and recovery
    const nAb = Math.round(nOrders * (0.55 + r() * 0.2))
    for (let k = 0; k < nAb; k++) {
      const who = person(), items = basket(), t0 = at()
      const consentEmail = r() < 0.86, consentWa = r() < 0.3
      const ageH = (now - t0) / 36e5
      const steps = [{ step: 1, after: 1 }, { step: 2, after: 24 }, { step: 3, after: 72 }]
      const recovered = r() < 0.26 && ageH > 2
      const recStep = recovered ? (r() < 0.55 ? 1 : r() < 0.7 ? 2 : 3) : null
      const nudges = steps.flatMap((s) => (['email', 'whatsapp'].filter((c) => (c === 'email' ? consentEmail : consentWa)).map((ch) => {
        const due = t0 + s.after * 36e5
        const sent = due < now && (!recovered || s.step <= recStep)
        return { step: s.step, channel: ch, dueAt: iso(due), sentAt: sent ? iso(due + 6e4) : null, status: sent ? 'Sent' : recovered && s.step > recStep ? 'Cancelled' : 'Scheduled', clicked: sent && (recovered ? s.step === recStep : r() < 0.18) }
      })))
      const id = `CK-${ckN++}`
      let orderId = null
      if (recovered) {
        const ct = Math.min(now - 6e4, t0 + steps[recStep - 1].after * 36e5 + int(10, 300) * 6e4)
        const code = recStep === 3 ? 'COMEBACK10' : null
        orderId = `TW-${orderN++}`
        orders.push({ id: orderId, ...who, items, ...totals(items, code), discountCode: code, shippingMethod: 'standard', createdAt: iso(ct), ...(() => { const a = (now - ct) / DAY, st = a > 4 ? 4 : a > 1.2 ? 2 : 0; return { status: FULFILMENT[st], timeline: FULFILMENT.slice(0, st + 1).map((x, i) => ({ status: x, at: iso(ct + [0, 0.35, 1.1, 2.6, 3.4][i] * DAY) })), carrier: st >= 2 ? pick(CARRIERS) : null, tracking: st >= 2 ? `1Z${int(100000, 999999)}${int(10000000, 99999999)}` : null } })(), consent: { email: consentEmail, whatsapp: consentWa }, assisted: r() < 0.2, recoveredFrom: id, autoAdvance: false })
      }
      checkouts.push({ id, token: `rc${ckN}${int(1000, 9999)}`, ...who, items, ...totals(items), startedAt: iso(t0), updatedAt: iso(t0 + 4 * 6e4), status: recovered ? 'Recovered' : ageH > 0.6 ? 'Abandoned' : 'Open', consent: { email: consentEmail, whatsapp: consentWa }, nudges: nudges.map((n) => ({ ...n, status: n.status === 'Scheduled' && ageH < 0.6 ? 'Scheduled' : n.status })), orderId })
    }
    // escalations to a person
    if (r() < 0.75) {
      const who = person(), t0 = at(), resolvedT = t0 + int(20, 240) * 6e4
      const open = d <= 1 && r() < 0.6
      tickets.push({ id: `TK-${tkN++}`, ...who, subject: pick(['Exchange for a bigger size', 'Package shows delivered but missing', 'Change shipping address', 'Rain shell seam question', 'Order arrived damaged', 'Gift wrapping request']), createdAt: iso(t0), status: open ? 'Open' : 'Resolved', firstResponseMins: open ? null : int(4, 55), resolvedAt: open ? null : iso(resolvedT), messages: [{ from: 'bot', text: 'Connecting you with our support team now.', at: iso(t0) }, { from: 'customer', text: pick(['Hi, I ordered a hoodie in M and need an L. Can I swap it?', 'My tracking says delivered but there is nothing on my porch.', 'I typed the wrong apartment number at checkout.', 'Is the rain shell OK for heavy downpours?']), at: iso(t0 + 6e4) }, ...(open ? [] : [{ from: 'agent', name: 'Dev Raman', text: 'Thanks for reaching out. I’ve sorted that for you and sent a confirmation email.', at: iso(t0 + int(4, 55) * 6e4) }])] })
    }
  }
  orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  // a known order for testing the tracker: TW-10044 / jordan.ellis@example.com
  const sample = orders.find((o) => o.status === 'Shipped') || orders[5]
  Object.assign(sample, { name: 'Jordan Ellis', email: 'jordan.ellis@example.com' })
  sample.id = 'TW-10044'

  // stock: reduce by recent sales is already reflected in catalog numbers
  const inventory = Object.fromEntries(PRODUCTS.flatMap((p) => p.variants.map((v) => [v.id, v.inventory])))
  // seed a few delivered post-purchase messages
  orders.slice(0, 8).forEach((o) => { if (o.consent.email) messages.push({ id: `MSG-${msgN++}`, channel: 'email', to: o.email, kind: 'order', ref: o.id, subject: `Order ${o.id} confirmed`, body: `Thanks ${o.name.split(' ')[0]}, we’ve got your order and will email you when it ships.`, at: o.createdAt, status: 'Sent' }) })

  return {
    seededAt: now, staff, inventory, traffic, orders, questions, checkouts, tickets, messages, optOuts: [], chats: [], activity: [],
    settings: { fastTiming: true },
    counters: { order: orderN + 300, ck: ckN + 100, tk: tkN + 50, msg: msgN + 10, chat: 1 },
  }
}
