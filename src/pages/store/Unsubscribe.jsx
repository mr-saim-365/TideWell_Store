import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MailX, Check } from 'lucide-react'
import { useShop } from '../../store'

export default function Unsubscribe() {
  const [sp] = useSearchParams()
  const channel = sp.get('c') === 'whatsapp' ? 'whatsapp' : 'email'
  const to = sp.get('to') || ''
  const done = useShop((s) => s.optOuts.some((o) => o.channel === channel && o.to === to))
  const unsubscribe = useShop((s) => s.unsubscribe)
  const [busy, setBusy] = useState(false)
  if (!to) return <div className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="text-3xl font-semibold">This link is incomplete</h1><p className="mt-2 text-slate">Use the unsubscribe link at the bottom of any message from us.</p></div>
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center sm:px-6">
      {done ? <Check className="mx-auto h-10 w-10 text-ok" /> : <MailX className="mx-auto h-10 w-10 text-wine" />}
      <h1 className="mt-4 text-3xl font-semibold">{done ? 'You’re unsubscribed' : `Stop ${channel === 'email' ? 'emails' : 'WhatsApp messages'}?`}</h1>
      <p className="mt-2 text-slate">{done ? `We won’t send cart reminders or order updates ${channel === 'email' ? 'by email' : 'on WhatsApp'} to ${to}. You’ll still get receipts you ask for at checkout.` : `${to} will no longer get cart reminders or order updates ${channel === 'email' ? 'by email' : 'on WhatsApp'}.`}</p>
      {!done && <button disabled={busy} onClick={() => { setBusy(true); unsubscribe(channel, to) }} className="btn btn-primary mt-7">Unsubscribe</button>}
      <p className="mt-6"><Link to="/" className="text-sm text-wine underline underline-offset-2">Back to the store</Link></p>
    </div>
  )
}
