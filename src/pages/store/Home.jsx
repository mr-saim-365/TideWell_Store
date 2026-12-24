import { Link } from 'react-router-dom'
import { ArrowRight, Truck, RotateCcw, Wrench, Leaf } from 'lucide-react'
import { PRODUCTS, HERO, BRAND } from '../../data/catalog'
import { Photo, ProductCard } from '../../components/product'
import { useShop } from '../../store'

const best = ['loopback-pullover-hoodie', 'trucker-denim-jacket', 'shetland-crew-knit', 'everyday-organic-tee'].map((h) => PRODUCTS.find((p) => p.handle === h))
const outer = ['recycled-puffer-jacket', 'packable-rain-shell', 'brushed-flannel-overshirt', 'heavyweight-crew-sweatshirt'].map((h) => PRODUCTS.find((p) => p.handle === h))

export default function Home() {
  const setChatOpen = useShop((s) => s.setChatOpen)
  return (
    <>
      <section className="relative isolate overflow-hidden bg-ink">
        <Photo id={HERO.main} alt="Folded knitwear and denim on a wooden table" w={1800} eager sizes="100vw" className="absolute inset-0 -z-10 h-full w-full opacity-70" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/85 via-ink/45 to-transparent" />
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:py-40">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-rose">Winter layers are in</p>
          <h1 className="mt-4 max-w-xl text-[42px] font-semibold leading-[1.04] text-white sm:text-6xl">Clothes you’ll still reach for in ten years.</h1>
          <p className="mt-5 max-w-md text-lg text-white/80">Heavy organic cotton, recycled wool and outerwear that actually keeps the weather out. Free repairs for the first year.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/collections/all" className="btn h-12 bg-white px-6 text-ink hover:bg-page">Shop all</Link>
            <Link to="/collections/cold-weather" className="btn h-12 border border-white/40 px-6 text-white hover:bg-white/10">The cold-weather edit</Link>
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-paper">
        <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-y-4 px-4 py-5 text-sm sm:px-6 lg:grid-cols-4">
          {[[Truck, `Free US shipping over $${BRAND.freeShipping}`], [RotateCcw, '30-day free returns'], [Wrench, 'Free repairs for a year'], [Leaf, 'Organic and recycled fibres']].map(([I, t]) => <li key={t} className="flex items-center gap-2.5"><I className="h-5 w-5 shrink-0 text-wine" />{t}</li>)}
        </ul>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="flex items-end justify-between gap-4"><div><h2 className="text-3xl font-semibold">The ones people reorder</h2><p className="mt-1 text-slate">Our four bestsellers, in every colour we make them.</p></div><Link to="/collections/all" className="hidden items-center gap-1 font-semibold text-wine sm:flex">Shop all <ArrowRight className="h-4 w-4" /></Link></div>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">{best.map((p, i) => <ProductCard key={p.handle} p={p} eager={i < 2} />)}</div>
      </section>

      <section className="mx-auto mt-20 grid max-w-7xl gap-4 px-4 sm:px-6 md:grid-cols-3">
        {[['Tops & knits', 'tops', HERO.knits], ['Denim & chinos', 'bottoms', HERO.denim], ['Outerwear', 'outerwear', HERO.rack]].map(([t, h, id]) => (
          <Link key={h} to={`/collections/${h}`} className="group relative block overflow-hidden rounded-2xl">
            <Photo id={id} alt="" w={900} h={1000} className="aspect-[4/5] w-full transition-transform duration-500 group-hover:scale-[1.03] md:aspect-[3/4]" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
            <p className="absolute bottom-5 left-5 flex items-center gap-2 font-display text-2xl font-semibold text-white">{t}<ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" /></p>
          </Link>
        ))}
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="grid items-center gap-8 overflow-hidden rounded-2xl bg-mist md:grid-cols-2">
          <Photo id={HERO.folded} alt="A stack of folded sweaters" w={1100} h={900} className="h-full min-h-[280px] w-full" />
          <div className="p-8 md:p-12">
            <p className="eyebrow">Not sure what to get?</p>
            <h2 className="mt-2 text-3xl font-semibold">Tell us what it’s for. We’ll find the piece.</h2>
            <p className="mt-3 max-w-md text-slate">Ask our shopping assistant for a rain layer under $150, the right hoodie size for 6′1″, or a gift for your dad. It knows every piece, every size we have left and our policies, and a real person is one tap away.</p>
            <button onClick={() => setChatOpen(true)} className="btn btn-primary mt-6">Ask the assistant</button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6">
        <h2 className="text-3xl font-semibold">Built for actual weather</h2>
        <p className="mt-1 text-slate">Recycled insulation, a fully taped rain shell and flannel that gets better with age.</p>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">{outer.map((p) => <ProductCard key={p.handle} p={p} />)}</div>
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-4 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {[['“Third Loopback hoodie. The first one is five years old and still the best thing I own.”', 'Marcus T., Denver'], ['“Wore the rain shell through a week in Scotland. Bone dry. The size guide was spot on, too.”', 'Hannah W., Seattle'], ['“My zip broke after eight months. They fixed it for free and had it back to me in ten days.”', 'Kenji O., Austin']].map(([q, a]) => (
            <figure key={a} className="card p-6"><blockquote className="text-[17px] leading-relaxed">{q}</blockquote><figcaption className="mt-4 text-sm text-slate">{a} · Verified buyer</figcaption></figure>
          ))}
        </div>
      </section>
    </>
  )
}
