import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import clsx from 'clsx'
import { ChevronDown, Eye, EyeOff, Lock, LogOut, RotateCcw, Menu, X, LayoutDashboard, Package, Headset, MailCheck, Boxes, ExternalLink } from 'lucide-react'
import { useShop } from '../../store'
import { useStaff, useAuth, can } from '../../auth'
import { ROLE_LABEL } from '../../data/seed'
import { BRAND } from '../../data/catalog'
import { Logo, Toasts, Modal, Field } from '../../components/ui'

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: Package },
  { to: '/admin/support', label: 'Support inbox', icon: Headset, badge: 'support' },
  { to: '/admin/recovery', label: 'Cart recovery', icon: MailCheck },
  { to: '/admin/inventory', label: 'Inventory', icon: Boxes, badge: 'stock' },
]

export default function AdminLayout() {
  const me = useStaff()
  const signOut = useAuth((a) => a.signOut)
  const tickets = useShop((s) => s.tickets)
  const inventory = useShop((s) => s.inventory)
  const orders = useShop((s) => s.orders)
  const { reset, toast } = useShop()
  const loc = useLocation()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const [mob, setMob] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const seenT = useRef(null), seenO = useRef(null)
  useEffect(() => { setMenu(false); setMob(false) }, [loc.pathname])
  useEffect(() => { document.title = `Admin · ${BRAND.name}` }, [])
  // New escalations and orders arrive live, including from a shopper in another tab.
  useEffect(() => {
    const ids = new Set(tickets.map((t) => t.id))
    if (seenT.current && me) tickets.filter((t) => !seenT.current.has(t.id)).slice(0, 2).forEach((t) => toast(`New chat escalation ${t.id} from ${t.name}`))
    seenT.current = ids
  }, [tickets]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const ids = new Set(orders.map((o) => o.id))
    if (seenO.current && me) orders.filter((o) => !seenO.current.has(o.id)).slice(0, 2).forEach((o) => toast(`New order ${o.id} · $${o.total.toFixed(2)}${o.recoveredFrom ? ' (recovered cart)' : ''}`))
    seenO.current = ids
  }, [orders]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!me) return <Navigate to={`/admin/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />
  const badges = { support: tickets.filter((t) => t.status === 'Open').length, stock: Object.values(inventory).filter((n) => n <= 3).length }
  return (
    <div className="min-h-screen bg-page">
      <header className="sticky top-0 z-40 bg-bar text-white">
        <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
          <button onClick={() => setMob(!mob)} className="grid h-10 w-10 place-items-center rounded-xl hover:bg-white/10 xl:hidden" aria-label="Menu" aria-expanded={mob}>{mob ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          <Link to="/admin" aria-label="Admin home"><Logo light sub="Store admin" /></Link>
          <nav aria-label="Admin" className="ml-4 hidden items-center gap-1 xl:flex">
            {NAV.map(({ to, label, icon: I, end, badge }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => clsx('flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors', isActive ? 'bg-white/15 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white')}>
                <I className="h-4 w-4" />{label}{badges[badge] > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-rose px-1 text-[11px] font-bold text-ink">{badges[badge]}</span>}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <a href="/" target="_blank" rel="noreferrer" className="hidden h-9 items-center gap-1.5 rounded-lg px-3 text-sm text-white/75 hover:bg-white/10 hover:text-white md:flex"><ExternalLink className="h-4 w-4" />View store</a>
            <div className="relative">
              <button onClick={() => setMenu(!menu)} aria-expanded={menu} className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-2 hover:bg-white/10">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-rose text-xs font-bold text-ink">{me.name.split(' ').map((w) => w[0]).join('')}</span>
                <span className="hidden text-left leading-tight lg:block"><span className="block text-sm font-semibold">{me.name}</span><span className="block text-[11px] text-white/60">{ROLE_LABEL[me.role]}</span></span>
                <ChevronDown className="h-4 w-4 text-white/60" />
              </button>
              {menu && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl border border-line bg-paper p-1.5 text-ink shadow-float animate-pop" role="menu">
                  <p className="px-3 pb-2 pt-1.5 text-xs text-slate">{me.email}</p>
                  {can(me, 'reset') && <button onClick={() => { setMenu(false); setConfirm(true) }} className="flex h-10 w-full items-center gap-2 rounded-lg px-3 text-sm hover:bg-mist" role="menuitem"><RotateCcw className="h-4 w-4" />Reset sample data</button>}
                  <button onClick={() => { signOut(); navigate('/admin/login') }} className="flex h-10 w-full items-center gap-2 rounded-lg px-3 text-sm hover:bg-mist" role="menuitem"><LogOut className="h-4 w-4" />Sign out</button>
                </div>
              )}
            </div>
          </div>
        </div>
        {mob && <nav className="border-t border-white/10 px-4 py-2 xl:hidden" aria-label="Admin mobile">{NAV.map(({ to, label, icon: I, end, badge }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => clsx('flex items-center gap-2 rounded-lg px-3 py-3 text-sm font-medium', isActive ? 'bg-white/15' : 'text-white/75')}><I className="h-4 w-4" />{label}{badges[badge] > 0 && <span className="ml-auto rounded-full bg-rose px-2 text-xs font-bold text-ink">{badges[badge]}</span>}</NavLink>)}</nav>}
      </header>
      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6"><Outlet /></main>
      <Toasts />
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Reset sample data?" footer={<div className="flex justify-end gap-2"><button className="btn btn-ghost" onClick={() => setConfirm(false)}>Cancel</button><button className="btn btn-primary" onClick={() => { reset(); setConfirm(false); toast('Sample store data restored') }}>Reset everything</button></div>}>
        <p className="text-slate">This restores 30 days of sample orders, chats, checkouts and stock. Orders, tickets and messages created since will be removed.</p>
      </Modal>
    </div>
  )
}

export function AdminLogin() {
  const me = useStaff()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const lockedUntil = useAuth((a) => a.lockedUntil)
  const signIn = useAuth((a) => a.signIn)
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [remember, setRemember] = useState(false)
  const [error, setError] = useState('')
  const [, tick] = useState(0)
  useEffect(() => { document.title = `Sign in · ${BRAND.name} admin` }, [])
  useEffect(() => { if (lockedUntil > Date.now()) { const t = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(t) } }, [lockedUntil])
  if (me) return <Navigate to={params.get('next') || '/admin'} replace />
  const locked = lockedUntil > Date.now()
  const submit = (e) => {
    e.preventDefault()
    if (!email.trim() || !pw) return setError('Enter your email and password.')
    const r = signIn(email, pw, remember)
    if (r.error === 'locked') setError('Too many attempts. Try again in 30 seconds.')
    else if (r.error) setError(`Email or password is incorrect.${r.left <= 2 ? ` ${r.left} attempt${r.left === 1 ? '' : 's'} left.` : ''}`)
    else nav(params.get('next') || '/admin', { replace: true })
  }
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-bar p-10 text-white lg:flex">
        <Logo light sub="Store admin" />
        <div><h1 className="text-4xl font-semibold leading-tight">Sales, support and stock on one board.</h1><p className="mt-4 max-w-md text-white/65">See what shoppers ask the assistant, which carts came back, what needs a reply and which sizes are about to run out.</p></div>
        <p className="text-sm text-white/45">Staff access only · Store owner · Support agent</p>
      </div>
      <div className="grid place-items-center px-4 py-12">
        <form onSubmit={submit} noValidate className="w-full max-w-sm">
          <div className="mb-8 lg:hidden"><Logo sub="Store admin" /></div>
          <h2 className="text-3xl font-semibold">Staff sign in</h2>
          <p className="mt-1 text-slate">{BRAND.name}</p>
          <div className="mt-6 space-y-4">
            <Field label="Work email" id="ad-email"><input id="ad-email" type="email" autoComplete="username" className="field" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
            <Field label="Password" id="ad-pw"><div className="relative"><input id="ad-pw" type={show ? 'text' : 'password'} autoComplete="current-password" className="field pr-11" value={pw} onChange={(e) => setPw(e.target.value)} /><button type="button" onClick={() => setShow(!show)} className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-slate hover:bg-mist" aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-[18px] w-[18px] accent-[#2b1d14]" />Keep me signed in on this device</label>
            {(error || locked) && <p className="rounded-lg bg-bad/10 px-3 py-2 text-sm text-bad" role="alert">{locked ? `Too many attempts. Try again in ${Math.ceil((lockedUntil - Date.now()) / 1000)} s.` : error}</p>}
            <button disabled={locked} className="btn btn-primary w-full"><Lock className="h-4 w-4" />Sign in</button>
          </div>
          <p className="mt-6 text-xs text-slate">Shopping? <Link to="/" className="font-semibold text-ink underline underline-offset-2">Go to the store</Link></p>
        </form>
      </div>
    </div>
  )
}
