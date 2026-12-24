import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation, Link } from 'react-router-dom'
import { useShop } from './store'
import StoreLayout from './pages/store/Layout'
import Home from './pages/store/Home'
import Collection from './pages/store/Collection'
import Product from './pages/store/Product'

// Checkout, tracking and the admin load on demand so browsing stays fast.
const Checkout = lazy(() => import('./pages/store/Checkout'))
const OrderPage = lazy(() => import('./pages/store/Order'))
const Track = lazy(() => import('./pages/store/Track'))
const Recover = lazy(() => import('./pages/store/Recover'))
const Unsubscribe = lazy(() => import('./pages/store/Unsubscribe'))
const Help = lazy(() => import('./pages/store/Help'))
const AdminLayout = lazy(() => import('./pages/admin/Layout'))
const AdminLogin = lazy(() => import('./pages/admin/Layout').then((m) => ({ default: m.AdminLogin })))
const Dashboard = lazy(() => import('./pages/admin/Dashboard'))
const Orders = lazy(() => import('./pages/admin/Orders'))
const Support = lazy(() => import('./pages/admin/Support'))
const Recovery = lazy(() => import('./pages/admin/Recovery'))
const Inventory = lazy(() => import('./pages/admin/Inventory'))

const Loading = () => <div className="grid min-h-[50vh] place-items-center text-slate" role="status">Loading…</div>

export default function App() {
  const loc = useLocation()
  useEffect(() => { if (!loc.hash) window.scrollTo(0, 0) }, [loc.pathname]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onStorage = (e) => { if (e.key === 'tidewell-v1') useShop.persist.rehydrate() }
    window.addEventListener('storage', onStorage)
    // abandoned-checkout detection, recovery nudges and order progress
    const id = setInterval(() => useShop.getState().tick(), 5000)
    useShop.getState().tick()
    return () => { window.removeEventListener('storage', onStorage); clearInterval(id) }
  }, [])
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<Orders />} />
          <Route path="support" element={<Support />} />
          <Route path="recovery" element={<Recovery />} />
          <Route path="inventory" element={<Inventory />} />
        </Route>
        <Route path="/checkout" element={<Checkout />} />
        <Route element={<StoreLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/collections/:handle" element={<Collection />} />
          <Route path="/products/:handle" element={<Product />} />
          <Route path="/orders/:id" element={<OrderPage />} />
          <Route path="/track" element={<Track />} />
          <Route path="/recover/:token" element={<Recover />} />
          <Route path="/unsubscribe" element={<Unsubscribe />} />
          <Route path="/help" element={<Help />} />
          <Route path="*" element={<div className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="text-3xl font-semibold">We couldn’t find that page</h1><p className="mt-2 text-slate">It may have moved, or the link has a typo.</p><Link to="/collections/all" className="btn btn-primary mt-6">Shop all</Link></div>} />
        </Route>
      </Routes>
    </Suspense>
  )
}
