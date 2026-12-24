import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import clsx from 'clsx'
import { Truck, RotateCcw, Wrench, Lock, Ruler, ChevronDown, MessageCircle, Check, Droplets, Flame } from 'lucide-react'
import { productByHandle, colorOf, SIZE_CHART, PRODUCTS, BRAND } from '../../data/catalog'
import { useShop } from '../../store'
import { Photo, Swatches, ProductCard, price } from '../../components/product'
import { Modal } from '../../components/ui'

function SizeGuide({ p, open, onClose }) {
  const chart = SIZE_CHART[p.type === 'Accessories' ? 'Tops' : p.type]
  return (
    <Modal open={open} onClose={onClose} title={`Size guide · ${p.title}`} wide>
      <p className="text-[15px] text-slate">{p.fitNote} {p.model}.</p>
      <div className="mt-4 overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[480px] text-sm">
          <thead className="bg-mist text-left"><tr>{chart.cols.map((c) => <th key={c} scope="col" className="px-3 py-2.5 font-semibold">{c}</th>)}</tr></thead>
          <tbody>{chart.rows.map((r) => <tr key={r[0]} className="border-t border-line">{r.map((c, i) => (i === 0 ? <th key={i} scope="row" className="px-3 py-2.5 text-left font-semibold">{c}</th> : <td key={i} className="px-3 py-2.5 num">{c}</td>))}</tr>)}</tbody>
        </table>
      </div>
      <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <p className="rounded-xl bg-mist p-3"><span className="font-semibold">How to measure.</span> {p.type === 'Bottoms' ? 'Measure around your natural waist, where you’d wear a belt, with the tape snug but not tight.' : 'Measure around the fullest part of your chest, under the arms, keeping the tape level.'}</p>
        <p className="rounded-xl bg-mist p-3"><span className="font-semibold">Between sizes?</span> {p.fit === 'Relaxed' ? 'This one runs roomy, so take the smaller size.' : 'Take the larger size for layering, smaller for a closer fit.'} Exchanges are free for 30 days.</p>
      </div>
    </Modal>
  )
}

function Acc({ title, children, open: o = false }) {
  const [open, setOpen] = useState(o)
  return (
    <div className="border-b border-line">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between py-4 text-left font-semibold">{title}<ChevronDown className={clsx('h-4 w-4 transition-transform', open && 'rotate-180')} /></button>
      {open && <div className="pb-4 text-[15px] leading-relaxed text-ink-soft">{children}</div>}
    </div>
  )
}

export default function Product() {
  const { handle } = useParams()
  const [sp, setSp] = useSearchParams()
  const p = productByHandle(handle)
  const inventory = useShop((s) => s.inventory)
  const { addToCart, toast, setChatOpen } = useShop()
  const color = p ? colorOf(p, sp.get('color')).name : null
  const [size, setSize] = useState(null)
  const [img, setImg] = useState(0)
  const [guide, setGuide] = useState(false)
  const [err, setErr] = useState('')
  const [added, setAdded] = useState(false)
  useEffect(() => { setImg(0); setAdded(false) }, [color, handle])
  useEffect(() => { setSize(p?.sizes.length === 1 ? p.sizes[0] : null); setErr('') }, [handle]) // eslint-disable-line react-hooks/exhaustive-deps
  const variants = useMemo(() => (p ? p.variants.filter((v) => v.color === color) : []), [p, color])
  const related = useMemo(() => (p ? PRODUCTS.filter((x) => x.handle !== p.handle && (x.type !== p.type || x.tags.some((t) => p.tags.includes(t)))).slice(0, 4) : []), [p])
  if (!p) return <div className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="text-3xl font-semibold">This product isn’t available</h1><Link to="/collections/all" className="btn btn-primary mt-6">Shop all</Link></div>
  const c = colorOf(p, color)
  const v = variants.find((x) => x.size === size)
  const left = v ? inventory[v.id] || 0 : null
  const setColor = (name) => { setSp({ color: name }, { replace: true }); if (size && !(inventory[p.variants.find((x) => x.color === name && x.size === size)?.id] > 0)) setSize(null) }
  const add = () => {
    if (!v) { setErr('Choose a size to continue.'); return }
    const r = addToCart(v.id, 1)
    if (!r.ok) { setErr(r.error); return }
    setErr(''); setAdded(true); setTimeout(() => setAdded(false), 2200)
  }
  const soldOutAll = variants.every((x) => !(inventory[x.id] > 0))
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
      <nav className="text-sm text-slate" aria-label="Breadcrumb"><Link to="/" className="hover:text-ink">Home</Link> / <Link to={`/collections/${p.type === 'Bottoms' ? 'bottoms' : p.type.toLowerCase()}`} className="hover:text-ink">{p.type === 'Bottoms' ? 'Denim & chinos' : p.type}</Link> / <span className="text-ink">{p.title}</span></nav>
      <div className="mt-5 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-2xl bg-mist"><Photo key={c.images[img]} id={c.images[img]} alt={`${p.title} in ${c.name}`} w={1200} h={1440} eager sizes="(min-width: 1024px) 55vw, 100vw" className="aspect-[5/6] w-full" /></div>
          {c.images.length > 1 && <div className="mt-3 flex gap-2">{c.images.map((id, i) => <button key={id} onClick={() => setImg(i)} aria-label={`Photo ${i + 1}`} aria-current={i === img} className={clsx('overflow-hidden rounded-lg ring-offset-2 ring-offset-page', i === img ? 'ring-2 ring-ink' : 'opacity-70 hover:opacity-100')}><Photo id={id} alt="" w={180} h={216} className="h-[86px] w-[72px]" /></button>)}</div>}
        </div>
        <div>
          {p.badge && <p className={clsx('inline-block rounded-md px-2 py-0.5 text-xs font-semibold', p.badge === 'Sale' ? 'bg-bad text-white' : 'bg-wine-light text-wine')}>{p.badge}</p>}
          <h1 className="mt-2 text-[34px] font-semibold leading-tight">{p.title}</h1>
          <p className="mt-2 flex items-baseline gap-3 text-2xl font-semibold num">{price(p.price)}{p.compareAt && <><span className="text-lg font-normal text-slate line-through">{price(p.compareAt)}</span><span className="text-sm font-semibold text-bad">Save {price(p.compareAt - p.price)}</span></>}</p>
          <p className="mt-1 text-sm text-slate">or 4 interest-free payments of {price(p.price / 4)}</p>
          <p className="mt-4 text-[17px] leading-relaxed text-ink-soft">{p.blurb}</p>
          {(p.waterproof || p.warmth >= 3) && <p className="mt-4 flex flex-wrap gap-2">{p.waterproof && <span className="chip"><Droplets className="h-4 w-4 text-info" />Fully waterproof</span>}{p.warmth >= 3 && <span className="chip"><Flame className="h-4 w-4 text-warn" />Warmth {p.warmth}/5</span>}</p>}

          <div className="mt-7"><p className="mb-2 text-sm"><span className="font-semibold">Colour:</span> {c.name}</p><Swatches p={p} value={c.name} onChange={setColor} size={34} label={false} /></div>

          {p.sizes.length > 1 && (
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between"><p className="text-sm"><span className="font-semibold">Size:</span> {size || <span className="text-slate">choose one</span>}</p><button onClick={() => setGuide(true)} className="flex items-center gap-1.5 text-sm font-semibold underline underline-offset-2"><Ruler className="h-4 w-4" />Size guide</button></div>
              <div className="grid grid-cols-6 gap-2" role="radiogroup" aria-label="Size">
                {variants.map((x) => { const n = inventory[x.id] || 0; return (
                  <button key={x.id} type="button" role="radio" aria-checked={size === x.size} aria-label={`${x.size}${n ? '' : ', sold out'}`} onClick={() => { setSize(x.size); setErr('') }} disabled={!n}
                    className={clsx('relative h-12 rounded-xl border text-[15px] font-semibold transition-colors', size === x.size ? 'border-ink bg-ink text-white' : 'border-line bg-paper hover:border-ink/50', !n && 'cursor-not-allowed text-slate/50 [background:repeating-linear-gradient(135deg,transparent_0_6px,var(--color-line)_6px_7px)]')}>{x.size}</button>
                ) })}
              </div>
              <p className="mt-2 text-sm text-slate">{p.fitNote}</p>
            </div>
          )}
          {left != null && left <= 5 && left > 0 && <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-warn"><span className="h-2 w-2 rounded-full bg-warn" />Only {left} left in {c.name}, {size}</p>}

          <div className="sticky bottom-0 z-20 -mx-4 mt-6 border-t border-line bg-page/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
            <button onClick={add} disabled={soldOutAll} className={clsx('btn h-[52px] w-full text-base', added ? 'bg-ok text-white' : 'btn-primary')}>{soldOutAll ? 'Sold out in this colour' : added ? <><Check className="h-5 w-5" />Added to cart</> : `Add to cart · ${price(p.price)}`}</button>
            {err && <p className="mt-2 text-sm font-medium text-bad" role="alert">{err}</p>}
          </div>
          <button onClick={() => setChatOpen(true)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-paper py-3 text-sm font-semibold hover:border-ink/40"><MessageCircle className="h-4 w-4 text-wine" />Not sure about fit? Ask the assistant</button>

          <ul className="mt-6 grid gap-3 rounded-2xl bg-mist p-4 text-sm sm:grid-cols-2">
            {[[Truck, `Free shipping over $${BRAND.freeShipping}`, 'Ships today if ordered by 2 pm PT'], [RotateCcw, 'Free 30-day returns', 'Exchanges for another size are free'], [Wrench, '1-year repair warranty', 'Broken zip or seam? We fix it'], [Lock, 'Secure checkout', 'Encrypted, card details never stored']].map(([I, t, d]) => <li key={t} className="flex gap-3"><I className="mt-0.5 h-5 w-5 shrink-0 text-wine" /><span><span className="block font-semibold">{t}</span><span className="text-slate">{d}</span></span></li>)}
          </ul>

          <div className="mt-6 border-t border-line">
            <Acc title="Details" open><ul className="list-disc space-y-1 pl-5">{p.details.map((d) => <li key={d}>{d}</li>)}</ul></Acc>
            <Acc title="Fit"><p>{p.fit}. {p.fitNote} {p.model}.</p></Acc>
            <Acc title="Materials & care"><p>{p.material}. {p.care}.</p></Acc>
            <Acc title="Shipping & returns"><p>Free standard shipping over ${BRAND.freeShipping} in the US, otherwise $6. Express (1–2 days) is $15. Free returns and exchanges within 30 days; sale items are exchange only.</p></Acc>
          </div>
        </div>
      </div>
      <section className="mt-20">
        <h2 className="text-2xl font-semibold">Wear it with</h2>
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">{related.map((x) => <ProductCard key={x.handle} p={x} />)}</div>
      </section>
      <SizeGuide p={p} open={guide} onClose={() => setGuide(false)} />
    </div>
  )
}
