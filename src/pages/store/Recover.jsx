import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ShoppingBag, Tag } from 'lucide-react'
import { useShop } from '../../store'

export default function Recover() {
  const { token } = useParams()
  const nav = useNavigate()
  const [res, setRes] = useState(null)
  useEffect(() => { setRes(useShop.getState().recover(token)) }, [token])
  if (!res) return null
  if (!res.ok) return <div className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="text-3xl font-semibold">{res.error}</h1><Link to="/collections/all" className="btn btn-primary mt-6">Keep shopping</Link></div>
  const first = res.checkout.name ? res.checkout.name.split(' ')[0] : null
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
      <ShoppingBag className="mx-auto h-10 w-10 text-wine" />
      <h1 className="mt-4 text-3xl font-semibold">Welcome back{first ? `, ${first}` : ''}</h1>
      <p className="mt-2 text-slate">We saved your cart exactly as you left it.{res.missing ? ` ${res.missing} item${res.missing > 1 ? 's have' : ' has'} sold out since, so we took ${res.missing > 1 ? 'them' : 'it'} out.` : ''}</p>
      {res.incentive && <p className="mx-auto mt-5 flex w-fit items-center gap-2 rounded-xl bg-ok/10 px-4 py-2 font-semibold text-ok"><Tag className="h-4 w-4" />COMEBACK10 is applied: 10% off</p>}
      <div className="mt-7 flex flex-wrap justify-center gap-3"><button onClick={() => nav('/checkout')} className="btn btn-wine h-12 px-6">Go to checkout</button><button onClick={() => { useShop.getState().setCartOpen(true) }} className="btn btn-outline h-12 px-6">Review cart</button></div>
    </div>
  )
}
