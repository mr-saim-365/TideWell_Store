import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import clsx from 'clsx'
import { SlidersHorizontal, X } from 'lucide-react'
import { PRODUCTS, COLLECTIONS } from '../../data/catalog'
import { ProductCard, stockFor } from '../../components/product'
import { useShop } from '../../store'
import Select from '../../components/Select'

const SORTS = [{ value: 'featured', label: 'Featured' }, { value: 'price-asc', label: 'Price, low to high' }, { value: 'price-desc', label: 'Price, high to low' }, { value: 'new', label: 'Newest' }]
// Colour families so filters stay short even with many named colourways.
const FAMILY = { 'Off White': 'White & cream', White: 'White & cream', Cream: 'White & cream', Chalk: 'White & cream', Natural: 'White & cream', Rust: 'Brown & rust', Chestnut: 'Brown & rust', Taupe: 'Brown & rust', Khaki: 'Brown & rust', Kraft: 'Brown & rust', Indigo: 'Blue', 'Light Wash': 'Blue', Rinse: 'Blue', 'Blue Plaid': 'Blue', Ocean: 'Blue', Black: 'Black & grey', Charcoal: 'Black & grey', Silver: 'Black & grey', 'Grey Plaid': 'Black & grey', Burgundy: 'Red & yellow', Sunflower: 'Red & yellow' }
const FAMILIES = ['White & cream', 'Brown & rust', 'Blue', 'Black & grey', 'Red & yellow']
const PRICES = [{ value: 'u50', label: 'Under $50', test: (p) => p < 50 }, { value: '50-100', label: '$50–$100', test: (p) => p >= 50 && p <= 100 }, { value: 'o100', label: 'Over $100', test: (p) => p > 100 }]
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '36', '38']

function Check({ on, label, onClick, count }) {
  return <button type="button" role="checkbox" aria-checked={on} onClick={onClick} className={clsx('flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[15px] hover:bg-mist', on && 'font-semibold')}><span className={clsx('grid h-[18px] w-[18px] shrink-0 place-items-center rounded border', on ? 'border-ink bg-ink text-white' : 'border-line bg-paper')}>{on && <svg viewBox="0 0 12 12" className="h-3 w-3"><path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>}</span><span className="flex-1">{label}</span>{count != null && <span className="text-xs text-slate">{count}</span>}</button>
}

export default function Collection() {
  const { handle } = useParams()
  const [sp, setSp] = useSearchParams()
  const inventory = useShop((s) => s.inventory)
  const col = COLLECTIONS.find((c) => c.handle === handle) || COLLECTIONS[0]
  const q = sp.get('q') || ''
  const [sort, setSort] = useState('featured')
  const [sizes, setSizes] = useState([])
  const [colors, setColors] = useState([])
  const [prices, setPrices] = useState([])
  const [inStock, setInStock] = useState(false)
  const [panel, setPanel] = useState(false)
  const toggle = (arr, set, v) => set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])
  const base = useMemo(() => PRODUCTS.filter(col.match).filter((p) => !q || [p.title, p.type, p.material, ...p.tags, ...p.colors.map((c) => c.name)].join(' ').toLowerCase().includes(q.toLowerCase())), [col, q])
  const list = useMemo(() => {
    let r = base.filter((p) => {
      if (prices.length && !PRICES.some((x) => prices.includes(x.value) && x.test(p.price))) return false
      if (colors.length && !p.colors.some((c) => colors.includes(FAMILY[c.name]))) return false
      if (sizes.length && !p.variants.some((v) => sizes.includes(v.size) && (inventory[v.id] || 0) > 0)) return false
      if (inStock && stockFor(inventory, p) === 0) return false
      return true
    })
    if (sort === 'price-asc') r = [...r].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') r = [...r].sort((a, b) => b.price - a.price)
    if (sort === 'new') r = [...r].sort((a, b) => (b.badge === 'New') - (a.badge === 'New'))
    return r
  }, [base, prices, colors, sizes, inStock, sort, inventory])
  const sizeOpts = SIZES.filter((s) => base.some((p) => p.sizes.includes(s)))
  const active = sizes.length + colors.length + prices.length + (inStock ? 1 : 0)
  const clear = () => { setSizes([]); setColors([]); setPrices([]); setInStock(false) }
  const filters = (
    <div className="space-y-6">
      {sizeOpts.length > 0 && <fieldset><legend className="mb-2 font-sans text-sm font-semibold">Size in stock</legend><div className="flex flex-wrap gap-1.5">{sizeOpts.map((s) => <button key={s} type="button" aria-pressed={sizes.includes(s)} onClick={() => toggle(sizes, setSizes, s)} className={clsx('h-9 min-w-11 rounded-lg border px-2 text-sm font-semibold', sizes.includes(s) ? 'border-ink bg-ink text-white' : 'border-line bg-paper hover:border-ink/40')}>{s}</button>)}</div></fieldset>}
      <fieldset><legend className="mb-1 font-sans text-sm font-semibold">Colour</legend>{FAMILIES.filter((f) => base.some((p) => p.colors.some((c) => FAMILY[c.name] === f))).map((f) => <Check key={f} on={colors.includes(f)} label={f} onClick={() => toggle(colors, setColors, f)} count={base.filter((p) => p.colors.some((c) => FAMILY[c.name] === f)).length} />)}</fieldset>
      <fieldset><legend className="mb-1 font-sans text-sm font-semibold">Price</legend>{PRICES.map((x) => <Check key={x.value} on={prices.includes(x.value)} label={x.label} onClick={() => toggle(prices, setPrices, x.value)} count={base.filter((p) => x.test(p.price)).length} />)}</fieldset>
      <fieldset><legend className="sr-only">Availability</legend><Check on={inStock} label="Hide sold out" onClick={() => setInStock(!inStock)} /></fieldset>
    </div>
  )
  return (
    <div className="mx-auto max-w-7xl px-4 pb-10 pt-8 sm:px-6">
      <nav className="text-sm text-slate" aria-label="Breadcrumb"><Link to="/" className="hover:text-ink">Home</Link> / <span className="text-ink">{col.title}</span></nav>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-4xl font-semibold">{q ? `Results for “${q}”` : col.title}</h1><p className="mt-1 text-slate">{q ? <button onClick={() => setSp({})} className="underline underline-offset-2">Clear search</button> : col.blurb}</p></div>
        <div className="flex items-center gap-2">
          <button onClick={() => setPanel(true)} className="btn btn-outline btn-sm lg:hidden"><SlidersHorizontal className="h-4 w-4" />Filter{active ? ` (${active})` : ''}</button>
          <div className="w-[190px]"><Select size="sm" full value={sort} onChange={setSort} ariaLabel="Sort products" options={SORTS} /></div>
        </div>
      </div>
      <div className="mt-6 flex gap-2 overflow-x-auto pb-1 no-scrollbar" aria-label="Collections">{COLLECTIONS.map((c) => <Link key={c.handle} to={`/collections/${c.handle}`} className={clsx('chip shrink-0 font-medium', c.handle === col.handle && 'bg-ink text-white')}>{c.title}</Link>)}</div>
      <div className="mt-8 grid gap-10 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">{filters}{active > 0 && <button onClick={clear} className="mt-5 text-sm font-semibold text-wine underline underline-offset-2">Clear all filters</button>}</aside>
        <div>
          <p className="mb-4 text-sm text-slate" aria-live="polite">{list.length} product{list.length === 1 ? '' : 's'}</p>
          {list.length ? <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">{list.map((p, i) => <ProductCard key={p.handle} p={p} eager={i < 3} />)}</div>
            : <div className="rounded-2xl border border-dashed border-line px-6 py-16 text-center"><p className="font-semibold">Nothing matches those filters</p><p className="mt-1 text-sm text-slate">Try a different size or colour.</p><button onClick={clear} className="btn btn-outline btn-sm mt-4">Clear filters</button></div>}
        </div>
      </div>
      {panel && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setPanel(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-2xl bg-paper p-5 animate-rise">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-sans text-lg font-semibold">Filter</h2><button onClick={() => setPanel(false)} className="grid h-10 w-10 place-items-center rounded-xl hover:bg-mist" aria-label="Close filters"><X className="h-5 w-5" /></button></div>
            {filters}
            <div className="sticky bottom-0 mt-6 flex gap-2 bg-paper pt-3"><button onClick={clear} className="btn btn-outline flex-1">Clear</button><button onClick={() => setPanel(false)} className="btn btn-primary flex-1">Show {list.length}</button></div>
          </div>
        </div>
      )}
    </div>
  )
}
