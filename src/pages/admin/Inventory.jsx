import { useMemo, useState } from 'react'
import clsx from 'clsx'
import { Plus } from 'lucide-react'
import { useShop } from '../../store'
import { useStaff, can } from '../../auth'
import { PRODUCTS, colorOf } from '../../data/catalog'
import { Pills } from '../../components/ui'
import { Photo } from '../../components/product'

export default function Inventory() {
  const me = useStaff()
  const inventory = useShop((s) => s.inventory)
  const { restock, toast } = useShop()
  const [show, setShow] = useState('low')
  const rows = useMemo(() => PRODUCTS.map((p) => ({ p, colors: p.colors.map((c) => ({ c, vs: p.variants.filter((v) => v.color === c.name) })) })), [])
  const isLow = (vs) => vs.some((v) => (inventory[v.id] ?? 0) <= 3)
  return (
    <div>
      <h1 className="text-3xl font-semibold">Inventory</h1>
      <p className="mt-1 text-slate">Units on hand by colour and size. Orders take stock out the moment they’re placed; the assistant and product pages warn shoppers when a size is down to its last few.</p>
      <div className="mt-5"><Pills label="Show" value={show} onChange={setShow} options={[{ value: 'low', label: 'Needs attention' }, { value: 'all', label: 'Everything' }]} /></div>
      <div className="mt-4 space-y-3">
        {rows.map(({ p, colors }) => {
          const cs = show === 'low' ? colors.filter((x) => isLow(x.vs)) : colors
          if (!cs.length) return null
          return (
            <section key={p.handle} className="card p-4">
              <div className="flex items-center gap-3"><Photo id={colorOf(p).images[0]} alt="" w={120} h={140} className="h-12 w-10 rounded-md" /><div><h2 className="font-sans font-semibold">{p.title}</h2><p className="text-xs text-slate">{p.type} · ${p.price}</p></div></div>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[560px] text-sm">
                  <thead><tr className="text-left text-slate"><th scope="col" className="py-1.5 pr-3 font-medium">Colour</th>{p.sizes.map((s) => <th key={s} scope="col" className="px-1.5 py-1.5 text-center font-medium">{s}</th>)}{can(me, 'restock') && <th className="sr-only">Restock</th>}</tr></thead>
                  <tbody>
                    {cs.map(({ c, vs }) => (
                      <tr key={c.name} className="border-t border-line">
                        <th scope="row" className="py-2 pr-3 text-left font-medium"><span className="mr-2 inline-block h-3 w-3 rounded-full align-middle ring-1 ring-line" style={{ background: c.hex }} />{c.name}</th>
                        {vs.map((v) => { const n = inventory[v.id] ?? 0; return <td key={v.id} className="px-1.5 py-2 text-center"><span title={v.sku} className={clsx('inline-grid h-8 min-w-10 place-items-center rounded-md px-1.5 font-semibold num', n === 0 ? 'bg-bad text-white' : n <= 3 ? 'bg-warn/15 text-warn' : 'bg-mist')}>{n}</span></td> })}
                        {can(me, 'restock') && <td className="py-2 pl-2 text-right"><button onClick={() => { vs.forEach((v) => (inventory[v.id] ?? 0) <= 3 && restock(v.id, 12)); toast(`Restocked low sizes of ${p.title}, ${c.name} (+12 each)`) }} disabled={!isLow(vs)} className="btn btn-outline btn-sm"><Plus className="h-4 w-4" />Restock low</button></td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
