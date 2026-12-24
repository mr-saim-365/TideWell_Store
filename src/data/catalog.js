// Tidewell Supply Co.: a fictional apparel brand. Products follow Shopify's shape
// (product → options → variants with SKU, price and inventory) so the catalog can be swapped
// for the Shopify Storefront API without changing the screens. See README › Connecting Shopify.

export const BRAND = {
  name: 'Tidewell Supply Co.',
  short: 'Tidewell',
  email: 'help@tidewell.example',
  whatsapp: '+1 (415) 555-0137',
  city: 'Portland, Oregon',
  freeShipping: 75,
}

// Unsplash photo ids (Unsplash License). Replace with the store's own product photography.
export const img = (id, w = 900, h) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=72`
export const HERO = { main: '1603400521630-9f2de124b33b', folded: '1562157873-818bc0726f68', knits: '1760013531865-89ff324f83a6', rack: '1699275303942-47957eea44b1', denim: '1604176354204-9268737828e4', store: '1441984904996-e0b6ba687e04' }

const S = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const W = ['28', '30', '32', '34', '36', '38']
const OS = ['One size']

// inventory per size, in the order of the size list; a number per colour can override
const P = (o) => o
export const PRODUCTS = [
  P({ handle: 'loopback-pullover-hoodie', title: 'Loopback Pullover Hoodie', type: 'Tops', price: 78, compareAt: null, badge: 'Bestseller',
    blurb: 'Heavy 380 g loopback cotton that softens with every wash. Our most-reached-for layer.',
    details: ['380 g/m² loopback organic cotton', 'Double-layer hood, flat drawcord', 'Kangaroo pocket with hidden phone sleeve', 'Garment-dyed, pre-shrunk'],
    material: '100% organic cotton', care: 'Machine wash cold, tumble dry low', fit: 'Relaxed', fitNote: 'Roomy through the body. Size down for a closer fit.', model: 'Model is 6′1″ / 185 cm and wears M',
    tags: ['everyday', 'layering', 'weekend', 'travel', 'cold', 'gift'], warmth: 3, waterproof: false,
    colors: [{ name: 'Off White', hex: '#efebe3', images: ['1620799140188-3b2a02fd9a77'] }, { name: 'Rust', hex: '#9a5432', images: ['1578768079052-aa76e52ff62e'] }, { name: 'Taupe', hex: '#a99a8d', images: ['1564557287817-3785e38ec1f5', '1611817757591-c3f345024273'] }],
    sizes: S, stock: { 'Off White': [6, 14, 22, 18, 9, 4], Rust: [5, 9, 3, 11, 6, 2], Taupe: [4, 12, 16, 13, 7, 3] } }),
  P({ handle: 'shetland-crew-knit', title: 'Shetland Crew Knit', type: 'Tops', price: 98, compareAt: 118, badge: 'Sale',
    blurb: 'Brushed wool-blend knit with a soft halo. Warm enough for cold mornings, light enough to layer.',
    details: ['70% recycled wool, 30% nylon for strength', '5-gauge rib collar, cuffs and hem', 'Slightly cropped body', 'Brushed by hand for a soft halo'],
    material: '70% recycled wool, 30% recycled nylon', care: 'Hand wash cold or dry clean, dry flat', fit: 'True to size', fitNote: 'Classic fit. Take your usual size.', model: 'Model is 5′9″ / 175 cm and wears S',
    tags: ['cold', 'layering', 'work', 'weekend', 'gift'], warmth: 4, waterproof: false,
    colors: [{ name: 'Cream', hex: '#e9e2d4', images: ['1574201635302-388dd92a4c3f'] }, { name: 'Chestnut', hex: '#6d3b26', images: ['1773747310662-e7cc9e681226'] }, { name: 'Rust', hex: '#a2522f', images: ['1773747203295-dc002c421c33'] }],
    sizes: S, stock: { Cream: [3, 8, 10, 7, 4, 1], Chestnut: [2, 6, 9, 5, 3, 0], Rust: [0, 0, 4, 6, 2, 1] } }),
  P({ handle: 'trucker-denim-jacket', title: 'Trucker Denim Jacket', type: 'Outerwear', price: 128, compareAt: null, badge: null,
    blurb: '13 oz rigid denim with a corduroy collar. Breaks in to fit you, and only you.',
    details: ['13 oz rigid cotton denim', 'Corduroy collar, copper shank buttons', 'Two chest flap pockets, two hand pockets', 'Rinse-washed for minimal shrinkage'],
    material: '100% cotton denim', care: 'Wash inside out, cold, rarely', fit: 'True to size', fitNote: 'Fits close at the shoulder. Size up to layer over a hoodie.', model: 'Model is 6′0″ / 183 cm and wears M',
    tags: ['everyday', 'layering', 'weekend', 'travel'], warmth: 2, waterproof: false,
    colors: [{ name: 'Indigo', hex: '#2f4a72', images: ['1611312449408-fcece27cdbb7', '1527016021513-b09758b777bd', '1543076447-215ad9ba6923'] }],
    sizes: S, stock: { Indigo: [3, 7, 9, 8, 5, 2] } }),
  P({ handle: 'straight-fit-jean', title: 'Straight Fit Jean', type: 'Bottoms', price: 88, compareAt: null, badge: null,
    blurb: 'A mid-rise straight leg in 12 oz stretch denim. The one pair that goes with everything.',
    details: ['12 oz denim, 2% stretch for recovery', 'Mid rise, straight from hip to hem', 'Five pockets, hidden coin pocket', '32″ inseam, easy to hem'],
    material: '98% cotton, 2% elastane', care: 'Machine wash cold inside out, hang dry', fit: 'True to size', fitNote: 'Sizes are waist in inches. Take your usual waist size.', model: 'Model is 6′1″ / 185 cm and wears 32',
    tags: ['everyday', 'work', 'weekend', 'travel'], warmth: 2, waterproof: false,
    colors: [{ name: 'Light Wash', hex: '#9db6cf', images: ['1602293589930-45aad59ba3ab'] }, { name: 'Rinse', hex: '#2c4064', images: ['1714143136372-ddaf8b606da7'] }],
    sizes: W, stock: { 'Light Wash': [4, 9, 12, 10, 6, 3], Rinse: [5, 11, 14, 12, 7, 2] } }),
  P({ handle: 'relaxed-twill-chino', title: 'Relaxed Twill Chino', type: 'Bottoms', price: 74, compareAt: null, badge: 'New',
    blurb: 'Peached cotton twill with a little stretch, cut relaxed with a gentle taper. Office to weekend.',
    details: ['Peached 9 oz cotton twill', '2% stretch, keeps its shape all day', 'Relaxed thigh, tapered ankle', 'Hidden zip pocket on the right hip'],
    material: '98% cotton, 2% elastane', care: 'Machine wash cold, tumble dry low', fit: 'Relaxed', fitNote: 'Relaxed through the thigh. Take your usual waist size.', model: 'Model is 5′11″ / 180 cm and wears 32',
    tags: ['work', 'office', 'everyday', 'travel'], warmth: 2, waterproof: false,
    colors: [{ name: 'Khaki', hex: '#c2a77c', images: ['1789238052416-d6c439162025'] }, { name: 'Black', hex: '#1f1f22', images: ['1584865288642-42078afe6942'] }],
    sizes: W, stock: { Khaki: [6, 10, 13, 11, 8, 4], Black: [5, 9, 4, 10, 6, 3] } }),
  P({ handle: 'brushed-flannel-overshirt', title: 'Brushed Flannel Overshirt', type: 'Tops', price: 72, compareAt: null, badge: null,
    blurb: 'Double-brushed cotton flannel, cut roomy so it works as a shirt or a light jacket.',
    details: ['Double-brushed 7 oz cotton flannel', 'Two button-flap chest pockets', 'Curved hem, wear tucked or loose', 'Matched plaid at the placket'],
    material: '100% cotton', care: 'Machine wash cold, tumble dry low', fit: 'Relaxed', fitNote: 'Roomy for layering. Size down for a shirt fit.', model: 'Model is 6′0″ / 183 cm and wears M',
    tags: ['layering', 'weekend', 'cold', 'everyday', 'outdoor'], warmth: 3, waterproof: false,
    colors: [{ name: 'Blue Plaid', hex: '#5a7192', images: ['1606724003282-df6ecad297ce'] }, { name: 'Grey Plaid', hex: '#6b6b6b', images: ['1782226728289-f81457b760f5'] }],
    sizes: S, stock: { 'Blue Plaid': [4, 8, 11, 9, 5, 2], 'Grey Plaid': [3, 7, 10, 8, 4, 1] } }),
  P({ handle: 'recycled-puffer-jacket', title: 'Recycled Puffer Jacket', type: 'Outerwear', price: 168, compareAt: null, badge: null,
    blurb: 'Down-free insulation from recycled bottles, warm to about −10 °C and packs into its own pocket.',
    details: ['100 g recycled synthetic insulation, rated to about −10 °C / 14 °F', 'Water-repellent recycled ripstop shell', 'Packs into its chest pocket', 'Two-way zip, adjustable hem'],
    material: 'Shell and fill: 100% recycled polyester', care: 'Machine wash cold, tumble dry low with dryer balls', fit: 'True to size', fitNote: 'Room for a sweater underneath. Take your usual size.', model: 'Model is 6′0″ / 183 cm and wears M',
    tags: ['cold', 'outdoor', 'travel', 'winter', 'gift'], warmth: 5, waterproof: false, waterResistant: true,
    colors: [{ name: 'Silver', hex: '#c9cbce', images: ['1706765779494-2705542ebe74'] }, { name: 'Burgundy', hex: '#6a2430', images: ['1608113562252-b320e7628e17'] }],
    sizes: S, stock: { Silver: [2, 5, 7, 6, 3, 1], Burgundy: [1, 4, 6, 2, 3, 1] } }),
  P({ handle: 'packable-rain-shell', title: 'Packable Rain Shell', type: 'Outerwear', price: 138, compareAt: null, badge: 'New',
    blurb: 'Fully seam-taped 2.5-layer waterproof shell that weighs 290 g and packs into a pocket.',
    details: ['2.5-layer waterproof, breathable membrane (10,000 mm)', 'Fully taped seams, water-resistant zips', 'Helmet-free adjustable hood', 'Weighs 290 g, packs into its hand pocket'],
    material: '100% recycled nylon, PFC-free water repellent', care: 'Machine wash cold, re-proof once a season', fit: 'True to size', fitNote: 'Cut to fit over a light layer. Size up to wear over a puffer.', model: 'Model is 5′8″ / 173 cm and wears S',
    tags: ['rain', 'outdoor', 'travel', 'hiking', 'layering'], warmth: 1, waterproof: true,
    colors: [{ name: 'Sunflower', hex: '#e2b023', images: ['1548624313-0396c75e4b1a'] }, { name: 'Ocean', hex: '#2f5f99', images: ['1567955465154-078c60ff5c9e'] }],
    sizes: S, stock: { Sunflower: [3, 6, 8, 7, 4, 2], Ocean: [4, 7, 9, 8, 4, 2] } }),
  P({ handle: 'everyday-organic-tee', title: 'Everyday Organic Tee', type: 'Tops', price: 32, compareAt: null, badge: 'Bestseller',
    blurb: '180 g organic jersey with a clean neckline that keeps its shape. Buy two.',
    details: ['180 g/m² organic combed cotton jersey', 'Taped shoulders, rib collar that won’t bacon', 'Side-seamed for a straight hang', 'Pre-shrunk'],
    material: '100% organic cotton', care: 'Machine wash cold, tumble dry low', fit: 'True to size', fitNote: 'Classic fit. Take your usual size.', model: 'Model is 6′0″ / 183 cm and wears M',
    tags: ['everyday', 'layering', 'gym', 'travel', 'warm weather', 'gift'], warmth: 1, waterproof: false,
    colors: [{ name: 'White', hex: '#f4f3ef', images: ['1581655353564-df123a1eb820', '1521572163474-6864f9cf17ab'] }],
    sizes: S, stock: { White: [12, 26, 34, 30, 18, 9] } }),
  P({ handle: 'heavyweight-crew-sweatshirt', title: 'Heavyweight Crew Sweatshirt', type: 'Tops', price: 68, compareAt: null, badge: null,
    blurb: 'The hoodie’s cleaner sibling: the same 380 g loopback cotton without the hood.',
    details: ['380 g/m² loopback organic cotton', 'Set-in sleeves, rib cuffs and hem', 'V-insert at the collar', 'Garment-dyed, pre-shrunk'],
    material: '100% organic cotton', care: 'Machine wash cold, tumble dry low', fit: 'Relaxed', fitNote: 'Slightly boxy. Size down for a closer fit.', model: 'Model wears M',
    tags: ['everyday', 'layering', 'weekend', 'gym', 'gift'], warmth: 3, waterproof: false,
    colors: [{ name: 'Chalk', hex: '#f1efe9', images: ['1620799140408-edc6dcb6d633'] }],
    sizes: S, stock: { Chalk: [5, 11, 2, 12, 8, 4] } }),
  P({ handle: 'washed-cotton-cap', title: 'Washed Cotton Cap', type: 'Accessories', price: 28, compareAt: null, badge: null,
    blurb: 'Six-panel cap in garment-washed cotton twill with an adjustable brass slide.',
    details: ['Garment-washed cotton twill', 'Unstructured six-panel crown', 'Adjustable strap with brass slide', 'Fits head sizes 54–60 cm'],
    material: '100% cotton', care: 'Hand wash, reshape and air dry', fit: 'One size', fitNote: 'Adjustable, fits head sizes 54–60 cm.', model: '',
    tags: ['everyday', 'gift', 'warm weather', 'travel'], warmth: 0, waterproof: false,
    colors: [{ name: 'White', hex: '#f3f2ee', images: ['1588850561407-ed78c282e89b'] }, { name: 'Charcoal', hex: '#4a4d52', images: ['1521369909029-2afed882baee'] }],
    sizes: OS, stock: { White: [24], Charcoal: [4] } }),
  P({ handle: 'canvas-market-tote', title: 'Canvas Market Tote', type: 'Accessories', price: 24, compareAt: null, badge: null,
    blurb: '12 oz cotton canvas tote with long handles that sit comfortably on the shoulder.',
    details: ['12 oz organic cotton canvas', '27″ handles, comfortable on the shoulder', 'Inside slip pocket', 'Holds up to 15 kg'],
    material: '100% organic cotton canvas', care: 'Machine wash cold, air dry', fit: 'One size', fitNote: '38 × 42 cm with a 12 cm gusset.', model: '',
    tags: ['everyday', 'gift', 'travel'], warmth: 0, waterproof: false,
    colors: [{ name: 'Kraft', hex: '#b08a5b', images: ['1535981444082-2a5dc0548ef3'] }, { name: 'Natural', hex: '#e8e1d1', images: ['1574365569389-a10d488ca3fb'] }],
    sizes: OS, stock: { Kraft: [31], Natural: [3] } }),
]

// Variants: one per colour × size, Shopify-style ids and SKUs.
PRODUCTS.forEach((p, pi) => {
  p.id = `gid://shopify/Product/${8100 + pi}`
  p.variants = p.colors.flatMap((c, ci) => p.sizes.map((s, si) => ({
    id: `${p.handle}--${c.name.toLowerCase().replace(/\s+/g, '-')}--${s.toLowerCase().replace(/\s+/g, '-')}`,
    sku: `TW-${String(pi + 1).padStart(2, '0')}${String.fromCharCode(65 + ci)}-${s.replace(/\s+/g, '').toUpperCase()}`,
    color: c.name, size: s, price: p.price, inventory: p.stock[c.name][si],
  })))
})
export const productByHandle = (h) => PRODUCTS.find((p) => p.handle === h)
export const variantById = (id) => { for (const p of PRODUCTS) { const v = p.variants.find((x) => x.id === id); if (v) return { product: p, variant: v } } return null }
export const colorOf = (p, name) => p.colors.find((c) => c.name === name) || p.colors[0]

export const COLLECTIONS = [
  { handle: 'all', title: 'Shop all', blurb: 'Everything we make, in one place.', match: () => true },
  { handle: 'tops', title: 'Tops & knits', blurb: 'Tees, sweatshirts, hoodies, flannel and knitwear.', match: (p) => p.type === 'Tops' },
  { handle: 'outerwear', title: 'Outerwear', blurb: 'Denim, rain shells and recycled insulation.', match: (p) => p.type === 'Outerwear' },
  { handle: 'bottoms', title: 'Denim & chinos', blurb: 'Two fits that go with everything.', match: (p) => p.type === 'Bottoms' },
  { handle: 'accessories', title: 'Accessories', blurb: 'Caps and canvas.', match: (p) => p.type === 'Accessories' },
  { handle: 'cold-weather', title: 'Cold-weather edit', blurb: 'The warmest pieces we make.', match: (p) => p.warmth >= 3 },
]

// Size charts in cm (chest for tops/outerwear, waist and inseam for bottoms)
export const SIZE_CHART = {
  Tops: { cols: ['Size', 'Chest (cm)', 'Length (cm)', 'Sleeve (cm)', 'Fits height'], rows: [['XS', '88–93', '67', '60', '160–168 cm'], ['S', '93–98', '69', '62', '165–173 cm'], ['M', '98–104', '72', '64', '170–180 cm'], ['L', '104–110', '74', '66', '178–186 cm'], ['XL', '110–118', '77', '67', '183–191 cm'], ['XXL', '118–126', '79', '68', '188–196 cm']] },
  Outerwear: { cols: ['Size', 'Chest (cm)', 'Length (cm)', 'Sleeve (cm)', 'Fits height'], rows: [['XS', '90–95', '66', '61', '160–168 cm'], ['S', '95–100', '68', '63', '165–173 cm'], ['M', '100–106', '71', '65', '170–180 cm'], ['L', '106–112', '73', '67', '178–186 cm'], ['XL', '112–120', '76', '68', '183–191 cm'], ['XXL', '120–128', '78', '69', '188–196 cm']] },
  Bottoms: { cols: ['Size', 'Waist (cm)', 'Hip (cm)', 'Inseam (cm)', 'Rise (cm)'], rows: [['28', '71–74', '92', '81', '26'], ['30', '76–79', '97', '81', '27'], ['32', '81–84', '102', '81', '28'], ['34', '86–89', '107', '81', '29'], ['36', '91–94', '112', '81', '30'], ['38', '96–99', '117', '81', '31']] },
}

// Policies: the single source the assistant answers from (policy-grounded answers).
export const POLICIES = {
  shipping: { title: 'Shipping', points: ['Free standard shipping on orders over $75 within the US.', 'Standard (3–5 business days): $6. Express (1–2 business days): $15.', 'Orders placed before 2 pm PT on a business day ship the same day.', 'International shipping to Canada, the UK and the EU: $18 flat, 6–10 business days, duties calculated at checkout.'] },
  returns: { title: 'Returns & exchanges', points: ['Free returns and exchanges within 30 days of delivery.', 'Items must be unworn and unwashed, with tags attached.', 'Start a return from the Track order page with your order number and email; we email a prepaid label.', 'Refunds go back to the original payment method within 5 business days of the return arriving.', 'Sale items can be exchanged but not refunded.'] },
  sizing: { title: 'Sizing', points: ['Tops and outerwear go by chest measurement; bottoms by waist in inches.', 'Hoodies, sweatshirts and flannel are a relaxed fit: size down for a closer fit.', 'The rain shell fits over a light layer; size up to wear it over the puffer.', 'Every product page has a size guide with measurements in cm.'] },
  care: { title: 'Care', points: ['Wash cold and inside out, and tumble dry low or hang dry.', 'Knitwear: hand wash cold and dry flat.', 'Re-proof the rain shell once a season with a wash-in water repellent.'] },
  payment: { title: 'Payment', points: ['We accept Visa, Mastercard, Amex, Apple Pay, Google Pay and Shop Pay.', 'Pay in 4 interest-free instalments on orders over $50.'] },
  warranty: { title: 'Repairs & warranty', points: ['Every piece is covered against manufacturing defects for one year.', 'Broken zip or popped seam? We repair it free within the first year.'] },
}

export const DISCOUNTS = { COMEBACK10: { pct: 10, label: '10% off your order' }, WELCOME10: { pct: 10, label: '10% off your first order' } }
export const SHIPPING_RATES = [
  { id: 'standard', label: 'Standard', eta: '3–5 business days', price: 6 },
  { id: 'express', label: 'Express', eta: '1–2 business days', price: 15 },
]
