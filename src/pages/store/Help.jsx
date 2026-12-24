import { POLICIES, SIZE_CHART, BRAND } from '../../data/catalog'
import { useShop } from '../../store'

export default function Help() {
  const setChatOpen = useShop((s) => s.setChatOpen)
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-4xl font-semibold">Help & policies</h1>
      <p className="mt-2 text-slate">The short version of everything. Still stuck? <button onClick={() => setChatOpen(true)} className="font-semibold text-wine underline underline-offset-2">Ask the assistant</button> or email {BRAND.email}.</p>
      <div className="mt-10 space-y-10">
        {Object.entries(POLICIES).map(([k, p]) => (
          <section key={k} id={k} className="scroll-mt-24"><h2 className="text-2xl font-semibold">{p.title}</h2><ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-ink-soft">{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
            {k === 'sizing' && Object.entries(SIZE_CHART).map(([t, c]) => <div key={t} className="mt-5"><h3 className="font-sans font-semibold">{t}</h3><div className="mt-2 overflow-x-auto rounded-xl border border-line"><table className="w-full min-w-[460px] text-sm"><thead className="bg-mist text-left"><tr>{c.cols.map((x) => <th key={x} scope="col" className="px-3 py-2 font-semibold">{x}</th>)}</tr></thead><tbody>{c.rows.map((r) => <tr key={r[0]} className="border-t border-line">{r.map((x, i) => <td key={i} className="px-3 py-2 num">{x}</td>)}</tr>)}</tbody></table></div></div>)}
          </section>
        ))}
      </div>
    </div>
  )
}
