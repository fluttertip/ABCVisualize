import { useMemo, useState } from 'react'
import { KundaliChart } from './KundaliChart'
import { NO_ARROWS } from '../lib/arrows'
import { fmtCal } from '../lib/calendar'
import { GRAHAS, GRAHA_ORDER, NAKSHATRAS, RASHIS } from '../lib/constants'
import { chartAtJd } from '../lib/customChart'
import { fmtDMS } from '../lib/math'
import { tithiAt } from '../lib/skyMatch'
import { trust } from '../lib/uncertainty'

const TITHI = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi']
export const tithiName = (n: number) => (n === 15 ? 'Purnima' : n === 30 ? 'Amavasya' : `${n <= 15 ? 'Shukla' : 'Krishna'} ${TITHI[(n - 1) % 15]}`)

/** The real sky at one moment, drawn as a chart with a degree table. Used under every search result and by the Ancient chart tool. */
export function MatchChart({ jd, lat, lon, shift, style = 'north' }: { jd: number; lat: number; lon: number; shift: number; style?: 'north' | 'south' }) {
  const chart = useMemo(() => chartAtJd(jd, lat, lon, shift), [jd, lat, lon, shift])
  const [st, setSt] = useState(style)
  const tithi = tithiAt(jd)
  const tr = trust(jd)
  return (
    <div className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-4 rounded-xl border border-white/10 bg-black/20 p-3 md:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
      <div>
        <div className="mb-1 flex items-center justify-between gap-2">
          <div className="font-mono text-[11.5px] text-slate-200">{fmtCal(jd, lon / 15)} <span className="text-slate-500">local mean time</span></div>
          <div className="seg"><button data-on={st === 'north'} onClick={() => setSt('north')}>North</button><button data-on={st === 'south'} onClick={() => setSt('south')}>South</button></div>
        </div>
        <div className="mx-auto aspect-square w-full max-w-[380px]"><KundaliChart chart={chart} style={st} focusH={1} focusG={null} toggles={NO_ARROWS} reveal={false} onPick={() => undefined} /></div>
      </div>
      <div className="slim-scroll min-w-0 overflow-x-auto">
        <table className="w-full min-w-[360px] text-left text-[12px]">
          <thead className="text-[10.5px] uppercase tracking-wider text-slate-500"><tr><th className="py-1.5 pr-2">Planet</th><th className="pr-2">Sign</th><th className="pr-2">House</th><th className="pr-2">Degree</th><th>Nakshatra</th></tr></thead>
          <tbody>
            <tr className="border-t border-white/10"><td className="py-1 pr-2 font-semibold text-amber-300">Lagna</td><td className="pr-2">{RASHIS[chart.lagnaIdx].name}</td><td className="pr-2">1</td><td className="pr-2 font-mono">{fmtDMS(chart.lagnaDeg)}</td><td>{NAKSHATRAS[chart.lagnaNak.idx].name} {chart.lagnaNak.pada}</td></tr>
            {GRAHA_ORDER.map((id) => { const p = chart.placements[id]; return (
              <tr key={id} className="border-t border-white/10"><td className="py-1 pr-2 font-semibold" style={{ color: GRAHAS[id].color }}>{GRAHAS[id].name}{p.retro ? ' (R)' : ''}</td><td className="pr-2">{RASHIS[p.rashiIdx].name} <span className="text-slate-500">{p.dignity.short}</span></td><td className="pr-2">{p.house}</td><td className="pr-2 font-mono">{fmtDMS(p.degInSign)}</td><td>{NAKSHATRAS[p.nak.idx].name} {p.nak.pada}</td></tr>
            ) })}
          </tbody>
        </table>
        {tr.years > 300 && <div className={`mt-2 rounded-lg border px-2.5 py-1.5 text-[11.5px] ${tr.tier === 'unreliable' ? 'border-rose-400/40 bg-rose-400/5 text-rose-200' : tr.tier === 'rough' ? 'border-amber-400/30 bg-amber-400/5 text-amber-200' : 'border-white/10 text-slate-300'}`}>{tr.text}</div>}
        <div className="mt-2 text-[11.5px] text-slate-400">Tithi: <b className="text-slate-200">{tithiName(tithi)}</b> ({tithi}). Ayanamsa used: {chart.ayanamsa.toFixed(2)}°.</div>
      </div>
    </div>
  )
}