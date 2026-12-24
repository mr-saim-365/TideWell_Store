import { PRODUCTS, POLICIES, SIZE_CHART, BRAND, productByHandle } from '../data/catalog'

/*
  The shopping assistant's brain. It runs in the browser: it parses the shopper's message for use case,
  budget, size, colour and product type, ranks the catalog, and answers policy questions only from POLICIES
  (so it never invents a shipping time or return rule). Every turn is logged with its topic and whether
  it was answered, which feeds the dashboard's "top questions" and "catalog gaps".
  To use a hosted LLM instead, call it from `reply()` with the same return shape (see README).
*/

const TYPE_WORDS = [
  [/hoodie|hoody|hooded sweat/, ['loopback-pullover-hoodie']],
  [/sweatshirt|crew ?neck sweat|crewneck/, ['heavyweight-crew-sweatshirt']],
  [/\btee\b|t-?shirt|tshirt/, ['everyday-organic-tee']],
  [/knit|sweater|jumper|wool/, ['shetland-crew-knit']],
  [/flannel|overshirt|\bshirt\b|plaid/, ['brushed-flannel-overshirt']],
  [/denim jacket|trucker|jean jacket/, ['trucker-denim-jacket']],
  [/jeans?\b|denim/, ['straight-fit-jean', 'trucker-denim-jacket']],
  [/chinos?|trousers|pants|slacks/, ['relaxed-twill-chino', 'straight-fit-jean']],
  [/puffer|down jacket|insulated|parka/, ['recycled-puffer-jacket']],
  [/rain|shell|waterproof|raincoat|wind ?breaker/, ['packable-rain-shell']],
  [/jacket|coat|outerwear/, ['trucker-denim-jacket', 'recycled-puffer-jacket', 'packable-rain-shell']],
  [/cap|hat\b|baseball/, ['washed-cotton-cap']],
  [/tote|bag/, ['canvas-market-tote']],
]
// Things people ask for that we don't sell: logged as catalog gaps.
const GAP_WORDS = [
  [/linen/, 'Linen pieces'], [/shorts?\b/, 'Shorts'], [/dress(es)?\b|skirt/, 'Dresses & skirts'], [/socks?\b/, 'Socks'], [/shoes?|sneakers?|boots?/, 'Footwear'],
  [/kids?|children|toddler|baby/, 'Kids sizes'], [/wide[- ]leg|baggy jean|bootcut|skinny/, 'More jean fits'], [/swim|trunks|bikini/, 'Swimwear'], [/beanie|scarf|gloves?|mittens?/, 'Winter accessories'],
  [/polo/, 'Polo shirts'], [/vest|gilet/, 'Vests'], [/leggings|yoga|running|athletic/, 'Activewear'], [/petite|tall sizes?|3xl|xxxl|plus size/, 'Extended sizes'],
]
const USE_WORDS = [
  [/rain|wet|drizzle|storm|monsoon/, 'rain', 'staying dry'], [/cold|winter|snow|freez|chilly|warm(est|er)? layer|keep me warm/, 'cold', 'cold weather'], [/travel|trip|flight|packable|vacation|holiday/, 'travel', 'travel'],
  [/office|work|meeting|smart casual|business/, 'work', 'work'], [/gym|workout|training/, 'gym', 'the gym'], [/hike|hiking|camp|outdoor|trail/, 'outdoor', 'outdoors'],
  [/gift|present|birthday|christmas|for my (dad|mom|mum|brother|sister|partner|boyfriend|girlfriend|husband|wife)/, 'gift', 'a gift'], [/layer/, 'layering', 'layering'],
  [/weekend|casual|lounge|everyday|daily/, 'everyday', 'everyday wear'], [/summer|hot|warm weather|heat/, 'warm weather', 'warm weather'],
]
const COLORS = ['white', 'black', 'grey', 'gray', 'blue', 'navy', 'brown', 'rust', 'cream', 'yellow', 'red', 'burgundy', 'khaki', 'beige', 'green', 'indigo', 'silver', 'charcoal', 'taupe', 'natural']

const fmt = (n) => `$${n.toFixed(0)}`
export const money = (n) => `$${Number(n).toFixed(2)}`

function parseBudget(t) {
  let m = t.match(/(?:between|from)\s*\$?(\d{2,4})\s*(?:and|to|-|–)\s*\$?(\d{2,4})/)
  if (m) return { min: +m[1], max: +m[2] }
  m = t.match(/\$?(\d{2,4})\s*(?:-|–|to)\s*\$?(\d{2,4})\s*(?:\$|dollars|usd)?/)
  if (m && (t.includes('$') || /budget|price|spend|dollars|usd/.test(t))) return { min: +m[1], max: +m[2] }
  m = t.match(/(?:under|below|less than|max(?:imum)?|up to|within|no more than|<)\s*\$?\s?(\d{2,4})/) || t.match(/budget (?:is |of )?\$?(\d{2,4})/) || t.match(/\$(\d{2,4})\s*(?:budget|max|or less)/)
  if (m) return { max: +m[1] }
  if (/cheap|affordable|inexpensive|budget/.test(t)) return { max: 60 }
  return null
}
function parseHeightCm(t) {
  let m = t.match(/(\d)\s*(?:'|′|ft|foot|feet)\s*(\d{1,2})?\s*(?:"|″|in|inches)?/)
  if (m) return Math.round((+m[1] * 12 + (+m[2] || 0)) * 2.54)
  m = t.match(/(1[4-9]\d|2[0-1]\d)\s*cm/)
  if (m) return +m[1]
  return null
}
function parseSize(t) {
  const m = t.match(/\b(?:size|in an?|in)\s+(xxs|xs|s|m|l|xl|xxl|small|medium|large|extra large|2xl|\d{2})\b/) || t.match(/\b(xs|xl|xxl)\b/)
  if (!m) return null
  const map = { small: 'S', medium: 'M', large: 'L', 'extra large': 'XL', '2xl': 'XXL' }
  return map[m[1]] || m[1].toUpperCase()
}
function sizeFromHeight(cm, type) {
  const chart = SIZE_CHART[type === 'Bottoms' ? 'Tops' : type] || SIZE_CHART.Tops
  const rows = chart.rows.map((r) => { const [a, b] = r[4].replace(' cm', '').split('–').map(Number); return { size: r[0], mid: (a + b) / 2 } })
  // the first size whose height range contains them (the smaller one where ranges overlap), else the nearest
  const inRange = chart.rows.find((r) => { const [a, b] = r[4].replace(' cm', '').split('–').map(Number); return cm >= a && cm <= b })
  if (inRange) return inRange[0]
  return rows.reduce((best, r) => (Math.abs(r.mid - cm) < Math.abs(best.mid - cm) ? r : best)).size
}

function rank({ types, uses, budget, colors, size }) {
  return PRODUCTS.map((p) => {
    let score = 1
    if (types.length) score += types.includes(p.handle) ? 6 - types.indexOf(p.handle) * 0.5 : -10
    uses.forEach((u) => { if (p.tags.includes(u)) score += 3 })
    if (uses.includes('rain') && p.waterproof) score += 4
    if (uses.includes('rain') && p.waterResistant) score += 1
    if (uses.includes('cold')) score += p.warmth
    if (budget?.max && p.price > budget.max) score -= 12
    if (budget?.min && p.price < budget.min) score -= 3
    const col = colors.length ? p.colors.find((c) => colors.some((w) => c.name.toLowerCase().includes(w.replace('gray', 'grey')))) : null
    if (colors.length) score += col ? 2 : -1
    const inStock = p.variants.some((v) => v.inventory > 0 && (!size || v.size === size) && (!col || v.color === col.name))
    if (!inStock) score -= 6
    if (p.badge === 'Bestseller') score += 0.6
    return { p, score, color: col?.name }
  }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score)
}

function why(p, uses) {
  if (uses.includes('rain') && p.waterproof) return 'Fully waterproof (10,000 mm) and packs to 290 g.'
  if (uses.includes('cold') && p.warmth >= 4) return p.handle.includes('puffer') ? 'Our warmest piece, rated to about −10 °C.' : 'Warm recycled wool that layers under a jacket.'
  if (uses.includes('travel') && p.tags.includes('travel')) return p.handle.includes('puffer') || p.handle.includes('shell') ? 'Packs into its own pocket.' : 'Wrinkle-tolerant and easy to pack.'
  if (uses.includes('work') && p.tags.includes('work')) return 'Smart enough for the office, comfortable all day.'
  if (uses.includes('gift')) return p.price < 40 ? 'An easy gift that fits everyone.' : 'A gift people actually wear.'
  return p.blurb.split('.')[0] + '.'
}

const POLICY_MATCH = [
  [/return|refund|exchange|send (it )?back/, 'returns'], [/ship|deliver|arrive|how long|when will|express|international|canada|uk|europe|duties|postage|dispatch/, 'shipping'],
  [/pay|klarna|afterpay|apple pay|installment|instalment|credit card|shop pay/, 'payment'], [/wash|care|clean|dry|shrink/, 'care'],
  [/warranty|repair|defect|broken|zip broke|seam/, 'warranty'],
]
const TOPIC_LABEL = { returns: 'Returns & exchanges', shipping: 'Shipping & delivery times', payment: 'Payment options', care: 'Care & washing', warranty: 'Repairs & warranty', sizing: 'Sizing & fit', order: 'Order status', recommend: 'Product recommendations', discount: 'Discount codes', stock: 'Stock & restocks', human: 'Asked for a person', greeting: 'Greeting', unknown: 'Not understood' }
export const topicLabel = (t) => TOPIC_LABEL[t] || t

/*
  reply(message, ctx) → { text, products?, chips?, source?, topic, resolved, gap?, offerHuman?, escalate?, orderLookup? }
  ctx: { product (handle of the page they're on), lastProducts, size }
*/
export function reply(message, ctx = {}) {
  const t = ` ${message.toLowerCase().replace(/[’']/g, "'")} `
  const here = ctx.product ? productByHandle(ctx.product) : null

  if (/human|agent|person|real someone|customer service|support team|speak to|talk to|someone real|representative/.test(t)) {
    return { topic: 'human', resolved: false, escalate: true, text: 'Of course. I’ll hand this chat to our support team now. They can see everything we’ve talked about, so you won’t need to repeat yourself.' }
  }
  if (/^\s*(hi|hello|hey|yo|good (morning|afternoon|evening)|hiya)\b[\s!.?]*$/.test(t)) {
    return { topic: 'greeting', resolved: true, text: `Hi! I’m the ${BRAND.short} shopping assistant. Tell me what you need it for, your budget or your size, and I’ll find the right piece. I can also answer shipping, returns and sizing questions.`, chips: ['Something for rain under $150', 'Warm layer for winter', 'What’s your return policy?', 'Help me pick a size'] }
  }
  const orderId = t.match(/\btw-?\s?(\d{5})\b/)
  if (orderId || /where('s| is) my order|track(ing)?|order status|my order|package|parcel|hasn'?t arrived|not arrived/.test(t)) {
    return { topic: 'order', resolved: true, orderLookup: orderId ? `TW-${orderId[1]}` : true, text: orderId ? `I can look up TW-${orderId[1]} for you. For your privacy, enter the email you ordered with and I’ll pull up the latest tracking.` : 'I can check that. Enter your order number (it starts with TW-) and the email you used, and I’ll show the latest status.' }
  }
  if (/discount|coupon|promo|code|voucher|offer|sale/.test(t) && !/size|fit|return|refund|exchange/.test(t)) {
    const sale = PRODUCTS.filter((p) => p.compareAt)
    return { topic: 'discount', resolved: true, text: 'New here? Use WELCOME10 for 10% off your first order. It’s applied at checkout.' + (sale.length ? ` There’s also ${sale.length === 1 ? 'one piece' : `${sale.length} pieces`} on sale right now:` : ''), products: sale.slice(0, 3).map((p) => ({ handle: p.handle })), source: 'Current offers' }
  }
  for (const [re, key] of POLICY_MATCH) {
    if (re.test(t) && !(key === 'shipping' && /size/.test(t))) {
      const pol = POLICIES[key]
      let pts = pol.points
      if (key === 'shipping' && /international|canada|uk|europe|eu\b|abroad|duties/.test(t)) pts = pol.points.filter((x) => /International/.test(x))
      else if (key === 'shipping' && /free/.test(t)) pts = pol.points.slice(0, 1)
      else if (key === 'returns' && /sale/.test(t)) pts = pol.points.filter((x) => /Sale/.test(x))
      return { topic: key, resolved: true, source: pol.title, text: pts.join(' '), chips: key === 'returns' ? ['How do I start a return?', 'How long do refunds take?'] : key === 'shipping' ? ['Do you ship internationally?', 'When will my order arrive?'] : undefined }
    }
  }

  const height = parseHeightCm(t)
  const size = parseSize(t) || ctx.size || null
  if (/what size|which size|size should|sizing|fit(s)? (big|small|large)|true to size|run (big|small|large)|size guide|between sizes|my size/.test(t) || (height && !/budget|\$/.test(t))) {
    const p = here || (TYPE_WORDS.find(([re]) => re.test(t)) ? productByHandle(TYPE_WORDS.find(([re]) => re.test(t))[1][0]) : null)
    if (height && p && p.sizes.length > 1) {
      let s = sizeFromHeight(height, p.type)
      if (p.type === 'Bottoms') return { topic: 'sizing', resolved: true, source: 'Size guide', text: `${p.title} sizes are your waist in inches. ${p.fitNote} If you’re usually a ${s} in tops, most people your height take a 32. Check the size guide's waist column for the exact fit.`, products: [{ handle: p.handle }] }
      const relaxed = p.fit === 'Relaxed'
      const idx = p.sizes.indexOf(s)
      const closer = relaxed && idx > 0 ? p.sizes[idx - 1] : null
      return { topic: 'sizing', resolved: true, source: 'Size guide', text: `At ${height} cm I’d go with ${s} in the ${p.title}. ${p.fitNote}${closer ? ` If you like it closer to the body, take ${closer}.` : ''}`, products: [{ handle: p.handle, size: s }] }
    }
    if (p) return { topic: 'sizing', resolved: true, source: 'Size guide', text: `${p.title}: ${p.fitNote} ${p.model ? `${p.model}.` : ''} Tell me your height (for example 5′10″ or 178 cm) and I’ll suggest a size.`, chips: ['5′8″', '5′11″', '6′2″'] }
    return { topic: 'sizing', resolved: true, source: 'Sizing', text: `${POLICIES.sizing.points.join(' ')} Which piece are you looking at, and how tall are you?` }
  }

  const types = [...new Set(TYPE_WORDS.filter(([re]) => re.test(t)).flatMap(([, hs]) => hs))]
  const uses = USE_WORDS.filter(([re]) => re.test(t)).map(([, u]) => u)
  const useNames = USE_WORDS.filter(([re]) => re.test(t)).map(([, , n]) => n)
  const budget = parseBudget(t)
  const colors = COLORS.filter((c) => t.includes(` ${c}`))
  const gap = GAP_WORDS.find(([re]) => re.test(t))

  if (/in stock|available|sold out|restock|back in stock|have (it|this) in/.test(t) && (here || types.length)) {
    const p = here || productByHandle(types[0])
    const vs = p.variants.filter((v) => (!size || v.size === size) && (!colors.length || colors.some((c) => v.color.toLowerCase().includes(c))))
    const ok = vs.filter((v) => v.inventory > 0)
    const low = ok.filter((v) => v.inventory <= 3)
    return { topic: 'stock', resolved: true, products: [{ handle: p.handle, size }], text: ok.length ? `Yes, ${p.title} is in stock${size ? ` in ${size}` : ''}${ok.length < vs.length ? ` (${vs.length - ok.length} colour/size ${vs.length - ok.length === 1 ? 'option is' : 'options are'} sold out)` : ''}.${low.length ? ` Only ${low[0].inventory} left in ${low[0].color} ${low[0].size}.` : ''}` : `${p.title} is sold out${size ? ` in ${size}` : ''} right now. Restocks usually land within 3 weeks. Want me to suggest something similar?` }
  }

  if (gap && !types.length) {
    const warm = /Linen|Shorts|Swimwear/.test(gap[1])
    const alt = rank({ types: [], uses: uses.length ? uses : [warm ? 'warm weather' : 'everyday'], budget, colors, size }).slice(0, 2)
    return { topic: 'recommend', resolved: false, gap: gap[1], text: `We don’t make ${gap[1].toLowerCase()} yet. I’ve passed that on to the team. ${alt.length ? 'In the meantime, these are close:' : ''}`, products: alt.map((r) => ({ handle: r.p.handle, color: r.color, size, why: why(r.p, uses) })), offerHuman: true }
  }

  if (types.length || uses.length || budget || colors.length || /recommend|suggest|looking for|need|want|something|what should|ideas|best/.test(t)) {
    const ranked = rank({ types, uses, budget, colors, size })
    if (!ranked.length) {
      const near = rank({ types, uses, budget: null, colors: [], size: null }).slice(0, 2)
      return { topic: 'recommend', resolved: false, gap: budget?.max ? `Under ${fmt(budget.max)}${types.length ? ` (${productByHandle(types[0]).type.toLowerCase()})` : ''}` : 'No match', text: `I couldn’t find an exact match${budget?.max ? ` under ${fmt(budget.max)}` : ''}${size ? ` in ${size}` : ''}. These are the closest:`, products: near.map((r) => ({ handle: r.p.handle, size, why: why(r.p, uses) })), offerHuman: true }
    }
    const top = ranked.slice(0, 3)
    const intro = [useNames.length ? `for ${useNames.join(' and ')}` : '', budget?.max ? `under ${fmt(budget.max)}` : '', size ? `in ${size}` : ''].filter(Boolean).join(', ')
    return {
      topic: 'recommend', resolved: true,
      text: intro ? `Here’s what I’d pick ${intro}:` : 'Here are a few good options:',
      products: top.map((r) => ({ handle: r.p.handle, color: r.color, size, why: why(r.p, uses) })),
      chips: [!size && 'What size should I get?', !budget && 'Anything under $80?', 'Do you ship internationally?'].filter(Boolean).slice(0, 3),
    }
  }

  return { topic: 'unknown', resolved: false, offerHuman: true, text: 'I’m not sure I understood that. I can recommend pieces by use, budget or size, help with sizing, or answer shipping, returns and order questions. Or I can connect you with our team.', chips: ['Something for rain', 'What’s your return policy?', 'Talk to a person'] }
}
