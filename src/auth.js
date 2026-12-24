import { create } from 'zustand'
import { useShop } from './store'
import { hashPw } from './data/seed'

/*
  Staff sign-in for the store admin. Sessions last 12 hours, or 7 days with "Keep me signed in".
  5 wrong passwords lock sign-in for 30 seconds. Shoppers check out as guests, like a Shopify store.
*/
const KEY = 'tidewell-staff-session', MAX_TRIES = 5, LOCK_MS = 30e3, SHORT = 12 * 36e5, LONG = 7 * 864e5
const safe = (fn) => { try { return fn() } catch { return null } }
const read = () => {
  for (const st of [localStorage, sessionStorage]) {
    const x = safe(() => JSON.parse(st.getItem(KEY)))
    if (x?.staffId && x.expires > Date.now()) return x.staffId
    safe(() => st.removeItem(KEY))
  }
  return null
}
export const CAN = { reset: ['owner'], recoverySettings: ['owner'], restock: ['owner'], orders: ['owner', 'support'], support: ['owner', 'support'] }
export const can = (u, a) => !!u && CAN[a].includes(u.role)

export const useAuth = create((set, get) => ({
  staffId: read(), fails: 0, lockedUntil: 0,
  signIn: (email, password, remember) => {
    if (get().lockedUntil > Date.now()) return { error: 'locked' }
    const e = email.trim().toLowerCase()
    const rec = useShop.getState().staff.find((x) => x.email === e)
    if (!rec || rec.passwordHash !== hashPw(e, password)) {
      const fails = get().fails + 1
      set(fails >= MAX_TRIES ? { fails: 0, lockedUntil: Date.now() + LOCK_MS } : { fails })
      return { error: fails >= MAX_TRIES ? 'locked' : 'invalid', left: MAX_TRIES - fails }
    }
    safe(() => { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY) })
    safe(() => (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify({ staffId: rec.id, expires: Date.now() + (remember ? LONG : SHORT) })))
    set({ staffId: rec.id, fails: 0, lockedUntil: 0 })
    return { user: rec }
  },
  signOut: () => { safe(() => { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY) }); set({ staffId: null }) },
}))
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === KEY || e.key === null) useAuth.setState({ staffId: read() }) })

export const useStaff = () => {
  const id = useAuth((a) => a.staffId)
  return useShop((s) => (id ? s.staff.find((x) => x.id === id) || null : null))
}
