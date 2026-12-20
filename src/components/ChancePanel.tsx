import { useState } from 'react'
import { estimateChance, Chance } from '../lib/chance'
import { OUTER_PLANETS, Pick, SEARCH_PLANETS, SearchItem } from '../lib/customChart'
import { useAnalysis } from '../store/useAnalysis'

const fmtYears = (y: number) => {
  if (!isFinite(y)) return 'never'
  if (y < 1 / 365) return `${(y * 365 * 24).toFixed(1)} hours`
  if (y < 1) return `${(y * 365.25).toFixed(1)} days`
  if (y < 1e6) return `${Math.round(y).toLocaleString()} years`
  return `${(y / 1e6).toFixed(1)} million years`
}
const SPANS = [1000, 10000, 100000, 200000, 500000, 1000000]

/** Part 2b: "does this chart ever happen?": a statistical answer that stays honest at any distance in time. */
export function ChancePanel() {
  const s = useAnalysis()
  const [res, setRes] = useState<Chance | null>(null), [busy, setBusy] = useState(false), [err, setErr] = useState('')

  const run = () => {
    const anyL = s.lagnaMode === 'any'
    const eff = (p: Pick): Pick => (anyL ? { sign: (p.sign - s.lagna.sign + 12) % 12, nak: null, pada: null } : s.matchNak ? p : { sign: p.sign, nak: null, pada: null })
    const picks: Partial<Record<SearchItem, Pick>> = {}
    SEARCH_PLANETS.forEach((id) => { if (s.use[id]) picks[id] = eff(s.planets[id]) })
    if (s.showOuter) OUTER_PLANETS.forEach((id) => { if (s.use[id]) picks[id] = eff(s.outer[id]) })
    if (!Object.keys(picks).length && !s.tithi) return setErr('Place at least one planet on the chart first.')
    if (!(Math.abs(s.lat) <= 90 && Math.abs(s.lon) <= 180)) return setErr('Check the place (latitude and longitude) in Part 2.')
    setErr(''); setBusy(true)
    setTimeout(() => { setRes(estimateChance({ picks, lagna: s.use.lagna && !anyL ? eff(s.lagna) : null, anyLagna: anyL, tithi: s.tithi, lat: s.lat, lon: s.lon })); setBusy(false) }, 30)
  }

  return (
    <section id="chance" className="mt-14 scroll-mt-4">
      <div className="text-[11px] font-medium uppercase tracking-wider text-emerald-400/80">Part 2b</div>
      <h2 className="text-xl font-semibold text-white">Can this chart ever happen? How often?</h2>
      <p className="mt-0.5 max-w-2xl text-[13px] text-mute">Works for any span of time, even a million years, because it does not look up a date. The planets move in cycles that never line up exactly, so every arrangement keeps coming back; the only question is how often. This measures how much of the sky your chart covers.</p>
      <div className="mt-3 flex items-center gap-3">
        <button type="button" className="btn-primary" onClick={run} disabled={busy}>{busy ? 'Working…' : 'Estimate for the chart in Part 1'}</button>
        {err && <span className="text-[12px] text-rose-400">{err}</span>}
      </div>
      {res && (
        <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="text-[15px] text-white">On average this chart happens once every <b className="text-emerald-300">{fmtYears(1 / res.perYear)}</b>.</div>
          <div className="mt-0.5 text-[12px] text-slate-400">The sky looks like it for about {(res.pInstant * 100).toExponential(2)}% of all time. A “moment” here is one stretch of minutes to hours (or days, if the Moon and Lagna are not used) when everything fits.</div>
          <div className="slim-scroll mt-3 overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-[12.5px]">
              <thead className="text-[10.5px] uppercase tracking-wider text-slate-500"><tr><th className="py-1.5 pr-3">Time span</th><th className="pr-3">Expected matches</th><th>Chance of at least one</th></tr></thead>
              <tbody>{SPANS.map((y) => { const l = res.perYear * y; return (
                <tr key={y} className="border-t border-white/10"><td className="py-1.5 pr-3">{y.toLocaleString()} years</td><td className="pr-3 font-mono">{l < 10 ? l.toFixed(2) : Math.round(l).toLocaleString()}</td><td className="font-mono">{l > 30 ? '~100%' : `${((1 - Math.exp(-l)) * 100).toFixed(l < 0.01 ? 3 : 1)}%`}</td></tr>
              ) })}</tbody>
            </table>
          </div>
          <div className="mt-3 text-[11.5px] leading-relaxed text-slate-400">
            Checked against the real search on four charts (Ram, Krishna with and without the lunar day, and a houses-only chart): the estimate was within about 15% of the actual count each time. It treats the planets as independent apart from Sun, Mercury and Venus (kept together, since Mercury and Venus stay near the Sun). It does not tell you <i>when</i>, and it ignores “allow mismatches”. Moments are expected, not scheduled: the chance column assumes they fall at random, which is what the planets’ cycles do over long spans.
          </div>
        </div>
      )}
    </section>
  )
}