import { ChartData } from '../lib/chart'
import { GRAHAS, RASHIS } from '../lib/constants'
import { PADA_MEANING, argalaOn, ordN, pada } from '../lib/classical'

/** Per-house extras for the detail panel: the house's pada (image) and the Argala (planetary intervention) on it. */
export function HouseLayers({ chart, h }: { chart: ChartData; h: number }) {
  const p = pada(chart, h), arg = argalaOn(chart, h)
  const tone = { supportive: 'text-emerald-300', harsh: 'text-rose-300', mixed: 'text-amber-300' }
  return (
    <details open className="group mt-3 rounded-lg border border-white/10 bg-white/[0.02]">
      <summary className="flex cursor-pointer list-none items-baseline gap-2 px-2.5 py-1.5 [&::-webkit-details-marker]:hidden">
        <span className="text-[10px] text-slate-500 transition group-open:rotate-90">▶</span>
        <span className="text-[11.5px] font-semibold uppercase tracking-wider text-white">Image &amp; intervention</span>
        <span className="text-[11px] text-mute">pada and argala</span>
      </summary>
      <div className="space-y-2 border-t border-white/10 px-2.5 py-2 text-[12.5px] leading-snug text-slate-300">
        <p><b className="text-white">Pada in the {ordN(p)} house ({RASHIS[(chart.lagnaIdx + p - 1) % 12].en}).</b> {PADA_MEANING[h]} {p === 1 ? 'It lands on your Lagna: the outer image and the inner reality are close.' : [6, 8, 12].includes(p) ? 'It falls in a difficult house: the outer image of this area can look worse than it is, or hide trouble.' : [1, 4, 5, 7, 9, 10, 11, 2].includes(p) ? 'It falls in a supportive house: the image of this area tends to be respected.' : 'It falls in the 3rd: the image is built by visible effort.'}</p>
        <div>
          <b className="text-white">Argala on this house.</b>
          {arg.length ? <ul className="mt-1 space-y-1">{arg.map((a) => <li key={a.label}><span className={tone[a.nature]}>{a.planets.map((g) => GRAHAS[g].name).join(', ')}</span> from the {ordN(a.from)} house ({a.label}): {a.nature === 'supportive' ? 'supportive' : a.nature === 'harsh' ? 'pressuring' : 'mixed'} push on this house. {a.stands ? 'Nothing blocks it, so it works.' : `Blocked by ${a.obstructors.map((g) => GRAHAS[g].name).join(', ')} (obstruction), so the effect is held back.`}</li>)}</ul> : <p className="text-slate-400">No planet is in a position to push on this house from outside (2nd, 4th, 5th, 11th from it).</p>}
        </div>
      </div>
    </details>
  )
}