import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import { Search, ShoppingBag, Menu, X, Truck, RotateCcw, Package } from 'lucide-react'
import { useShop } from '../../store'
import { BRAND, PRODUCTS, colorOf } from '../../data/catalog'
import { Logo, Toasts } from '../../components/ui'
import { Photo, price } from '../../components/product'
import CartDrawer from '../../components/CartDrawer'
import ChatWidget from '../../components/ChatWidget'

const NAV = [['Shop all', '/collections/all'], ['Tops & knits', '/collections/tops'], ['Outerwear', '/collections/outerwear'], ['Denim & chinos', '/collections/bottoms'], ['Accessories', '/collections/accessories']]
const MESSAGES = [`Free US shipping over $${BRAND.freeShipping}`, 'Free 30-day returns and exchanges', 'Order by 2 pm PT, ships today']

function SearchBox({ onDone, autoFocus }) {
  const [q, setQ] = useState('')
  const nav = useNavigate()
  const hits = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (t.length < 2) return []
    return PRODUCTS.filter((p) => [p.title, p.type, p.material, ...p.tags, ...p.colors.map((c) => c.name)].join(' ').toLowerCase().includes(t)).slice(0, 5)
  }, [q])
  return (
    <div className="relative">
      <form onSubmit={(e) => { e.preventDefault(); if (q.trim()) { nav(`/collections/all?q=${encodeURIComponent(q.trim())}`); onDone?.() } }} role="search">
        <label htmlFor="site-search" className="sr-only">Search products</label>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate" />
        <input id="site-search" autoFocus={autoFocus} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search hoodies, denim, rain…" className="field h-10 pl-9" autoComplete="off" />
      </form>
      {hits.length > 0 && (
        <ul className="absolute inset-x-0 top-12 z-50 overflow-hidden rounded-xl border border-line bg-paper shadow-float">
          {hits.map((p) => (
            <li key={p.handle}><Link to={`/products/${p.handle}`} onClick={() => { setQ(''); onDone?.() }} className="flex items-center gap-3 px-3 py-2 hover:bg-mist"><Photo id={colorOf(p).images[0]} alt="" w={120} h={140} className="h-12 w-10 rounded-md" /><span className="flex-1 text-sm font-semibold">{p.title}</span><span className="text-sm text-slate num">{price(p.price)}</span></Link></li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function StoreLayout() {
  const count = useShop((s) => s.cart.items.reduce((a, i) => a + i.qty, 0))
  const setCartOpen = useShop((s) => s.setCartOpen)
  const [menu, setMenu] = useState(false)
  const [msg, setMsg] = useState(0)
  const loc = useLocation()
  const bump = useRef(count)
  const [pulse, setPulse] = useState(false)
  useEffect(() => { setMenu(false) }, [loc.pathname])
  useEffect(() => { const t = setInterval(() => setMsg((m) => (m + 1) % MESSAGES.length), 4500); return () => clearInterval(t) }, [])
  useEffect(() => { if (count > bump.current) { setPulse(true); const t = setTimeout(() => setPulse(false), 500); bump.current = count; return () => clearTimeout(t) } bump.current = count }, [count])
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-paper focus:px-3 focus:py-2">Skip to content</a>
      <div className="bg-ink text-center text-[13px] text-white/90"><p className="mx-auto h-9 max-w-7xl px-4 leading-9" aria-live="polite"><span key={msg} className="inline-block animate-fade">{MESSAGES[msg]}</span></p></div>
      <header className="sticky top-0 z-40 border-b border-line bg-page/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <button className="grid h-10 w-10 place-items-center rounded-xl hover:bg-mist xl:hidden" onClick={() => setMenu(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          <Link to="/" aria-label={`${BRAND.name} home`}><Logo /></Link>
          <nav className="ml-4 hidden items-center gap-0.5 xl:flex" aria-label="Main">
            {NAV.map(([l, to]) => <NavLink key={to} to={to} className={({ isActive }) => clsx('whitespace-nowrap rounded-lg px-3 py-2 text-[15px] font-medium transition-colors', isActive ? 'text-wine' : 'text-ink hover:bg-mist')}>{l}</NavLink>)}
          </nav>
          <div className="ml-auto hidden w-56 md:block"><SearchBox /></div>
          <Link to="/track" className="ml-auto hidden items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium hover:bg-mist sm:flex md:ml-0"><Package className="h-4 w-4" />Track order</Link>
          <button onClick={() => setCartOpen(true)} className={clsx('relative grid h-11 w-11 place-items-center rounded-xl hover:bg-mist max-sm:ml-auto', pulse && 'animate-pop')} aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`}>
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && <span className="absolute right-1 top-1 grid h-5 min-w-5 place-items-center rounded-full bg-wine px-1 text-[11px] font-bold text-white num">{count}</span>}
          </button>
        </div>
      </header>
      {menu && (
        <div className="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setMenu(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-paper p-5 animate-fade">
            <div className="flex items-center justify-between"><Logo /><button onClick={() => setMenu(false)} className="grid h-10 w-10 place-items-center rounded-xl hover:bg-mist" aria-label="Close menu"><X className="h-5 w-5" /></button></div>
            <div className="mt-5"><SearchBox onDone={() => setMenu(false)} /></div>
            <nav className="mt-4 flex flex-col" aria-label="Mobile">
              {[...NAV, ['Cold-weather edit', '/collections/cold-weather'], ['Track an order', '/track'], ['Help & policies', '/help']].map(([l, to]) => <NavLink key={to} to={to} className="border-b border-line py-3.5 text-[17px] font-medium">{l}</NavLink>)}
            </nav>
          </div>
        </div>
      )}
      <main id="main" className="flex-1"><Outlet /></main>
      <footer className="mt-20 bg-ink text-white/80">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed">Organic cotton, recycled wool and honest outerwear, designed in {BRAND.city} and made to be worn hard.</p>
            <p className="mt-4 text-sm">{BRAND.email}<br />WhatsApp {BRAND.whatsapp}</p>
          </div>
          <div><h2 className="font-sans text-sm font-semibold text-white">Shop</h2><ul className="mt-3 space-y-2 text-sm">{NAV.map(([l, to]) => <li key={to}><Link to={to} className="hover:text-white">{l}</Link></li>)}</ul></div>
          <div><h2 className="font-sans text-sm font-semibold text-white">Help</h2><ul className="mt-3 space-y-2 text-sm"><li><Link to="/track" className="hover:text-white">Track your order</Link></li><li><Link to="/help#shipping" className="hover:text-white">Shipping</Link></li><li><Link to="/help#returns" className="hover:text-white">Returns & exchanges</Link></li><li><Link to="/help#sizing" className="hover:text-white">Size guide</Link></li><li><Link to="/help#warranty" className="hover:text-white">Repairs</Link></li></ul></div>
          <div><h2 className="font-sans text-sm font-semibold text-white">Why Tidewell</h2><ul className="mt-3 space-y-2.5 text-sm"><li className="flex gap-2"><Truck className="h-4 w-4 shrink-0 text-rose" />Free shipping over ${BRAND.freeShipping}</li><li className="flex gap-2"><RotateCcw className="h-4 w-4 shrink-0 text-rose" />30-day free returns</li><li className="flex gap-2"><Package className="h-4 w-4 shrink-0 text-rose" />Free repairs for a year</li></ul></div>
        </div>
        <div className="border-t border-white/10"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-white/55 sm:px-6"><p>© {new Date().getFullYear()} {BRAND.name}</p><p className="flex gap-4"><Link to="/help" className="hover:text-white">Policies</Link><Link to="/admin" className="hover:text-white">Store admin</Link></p></div></div>
      </footer>
      <CartDrawer />
      <ChatWidget />
      <Toasts />
    </div>
  )
}
