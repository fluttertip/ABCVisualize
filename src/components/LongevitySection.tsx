import { useMemo, useState } from 'react'
import type { ChartData } from '../lib/chart'
import { GRAHAS } from '../lib/constants'
import type { ShadbalaResult } from '../lib/shadbala'
import { Method, span } from '../bphs/calc/longevity'
import { pairLongevity } from '../bphs/calc/pairLongevity'
import { specialLagnas } from '../lib/classical'
import { yogaMatcher } from '../bphs/yogaConditions'
import { CH43_YOGAS, CLASSES } from '../bphs/rules/ch43Yogas'

const th = 'px-2 py-1 text-left text-[10.5px] font-semibold uppercase tracking-wider text-slate-500'
const td = 'px-2 py-1.5 text-[12.5px] text-slate-300 align-top'
const METHODS: [Method, string][] = [['pinda', 'Pindayu (v4-15)'], ['nisarga', 'Nisargayu (v16-17)'], ['amsa', 'Amsayu (v18-22)']]

export function LongevitySection({ natal, sb }: { natal: ChartData; sb: ShadbalaResult }) {
  const [open, setOpen] = useState(false)
  const ratios = useMemo(() => Object.fromEntries(sb.rows.map((r) => [r.id, r.ratio])), [sb])
  const spans = useMemo(() => METHODS.map(([m, label]) => ({ label, ...span(natal, ratios, m) })), [natal, ratios])
  const pairs = useMemo(() => {
    const hora = specialLagnas(natal, sb).find((l) => l.name === 'Hora Lagna')
    return hora ? pairLongevity(natal, hora.lon) : null
  }, [natal, sb])
  const yogas = useMemo(() => yogaMatcher(natal, ratios)(CH43_YOGAS), [natal, ratios])

  return (
    <div className="space-y-3">
      <p className="text-[11.5px] leading-snug text-mute">BPHS ch.43. These are the figures the old book's arithmetic gives. They are not a prediction of how long anyone will live, and no dates are worked out from them. The result depends heavily on an exact birth time.</p>
      {!open ? <button className="btn !py-1 text-[11.5px]" onClick={() => setOpen(true)}>Show the book's calculation</button> : (
        <>
          {spans.map((s) => (
            <div key={s.method} className="overflow-x-auto">
              <h3 className="mb-1 text-[12px] font-semibold text-white">{s.label}</h3>
              <table className="w-full min-w-[480px] border-collapse">
                <thead><tr><th className={th}>Giver</th><th className={th}>Basic years</th><th className={th}>Changes that apply (of the reductions, the largest is used)</th><th className={th}>Net years</th></tr></thead>
                <tbody>
                  {s.lines.map((l) => <tr key={l.id} className="border-t border-white/5"><td className={td}>{GRAHAS[l.id].name}</td><td className={`${td} font-mono`}>{l.basic.toFixed(2)}</td><td className={td}>{l.reasons.join('; ') || 'none'}</td><td className={`${td} font-mono`}>{l.net.toFixed(2)}</td></tr>)}
                  <tr className="border-t border-white/5"><td className={td}>Ascendant</td><td className={`${td} font-mono`}>{s.lagna.years.toFixed(2)}</td><td className={td}>{s.lagna.basis}</td><td className={`${td} font-mono`}>{s.lagna.years.toFixed(2)}</td></tr>
                </tbody>
              </table>
              <p className="mt-1 text-[12px] text-slate-400">Method total: {s.total.toFixed(2)} years of 360 days ({s.solar.toFixed(2)} solar years).</p>
            </div>
          ))}
          <p className="text-[11.5px] leading-snug text-mute">Verses 30-32 pick one method by whichever of the ascendant, Sun or Moon is strongest, and average them if equal. The text gives no way to measure the ascendant's strength, so every method is shown and none is chosen.</p>
          {pairs && (
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5 text-[12.5px] text-slate-300">
              <h3 className="mb-1 text-[12px] font-semibold text-white">Three-pair method (v33-50)</h3>
              {pairs.pairs.map((p) => <p key={p.label}>{p.label} ({p.a.name}, {p.b.name}): <b className="text-white">{p.result}</b></p>)}
              <p className="mt-1">Taken: <b className="text-white">{pairs.chosen}</b>, because {pairs.why}. Basic years: {pairs.years} (v41-44).</p>
              <p>After the v45-46 adjustment ({pairs.contributors.join(', ')}; average {pairs.average.toFixed(2)}° into their signs): {pairs.net.toFixed(2)} years. The book's own example works the other way round, which would give {pairs.other.toFixed(2)}.</p>
              {pairs.shifts.map((t) => <p key={t}>{t}</p>)}
              <p>Class after v47-50: <b className="text-white">{pairs.finalClass}</b>. The text gives no new year figure for a changed class.</p>
              <p className="mt-1 text-[11.5px] text-mute">Hora Lagna uses this app's formula; the book refers to a page that was not attached and its example differs.</p>
            </div>
          )}
          <div className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5 text-[12.5px] text-slate-300">
            <h3 className="mb-1 text-[12px] font-semibold text-white">Combinations named in the book (v55-78)</h3>
            {yogas.length ? yogas.map((y) => <p key={y.id}><b className="text-white">{y.result}</b> (v{y.verses}): {y.formed}</p>) : <p>None of the listed combinations is present.</p>}
            <p className="mt-1 text-[11.5px] text-mute">Several can apply at once and may disagree; the text gives no order between them, so all are shown. Verse 59 says good combinations add to the calculated span and bad ones take away, but gives no amount. Verses 57 and 58 are left out because the text does not explain the divisions they need.</p>
          </div>
          <p className="text-[11.5px] leading-snug text-mute">The book's classes (v51-54): {CLASSES.map(([n, v]) => `${n}: ${v}`).join('; ')}.</p>
        </>
      )}
    </div>
  )
}