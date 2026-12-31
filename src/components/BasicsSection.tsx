import { useMemo } from 'react'
import type { BirthInput, ChartData } from '../lib/chart'
import { GRAHAS, GRAHA_ORDER, RASHIS } from '../lib/constants'
import { fmtDMS } from '../lib/math'
import type { ShadbalaResult } from '../lib/shadbala'
import { kalavelas } from '../lib/classical'
import { SEVEN, fixedNature, natureOf } from '../bphs/shared'
import { ch3Nature, degreeStatus, goodShare, pranapada } from '../bphs/calc/basics'
import { PLANET_INFO, PRANAPADA_GOOD_HOUSES, PlanetInfo, STRENGTH_NOTES } from '../bphs/rules/ch3'

const th = 'px-2 py-1 text-left text-[10.5px] font-semibold uppercase tracking-wider text-slate-500'
const td = 'px-2 py-1.5 text-[12.5px] text-slate-300 align-top'
const h3 = 'mb-1 text-[12px] font-semibold text-white'
const posText = (lon: number) => { const s = Math.floor(lon / 30) % 12; return `${RASHIS[s].en} ${fmtDMS(lon - s * 30)}` }
const ROWS: [keyof PlanetInfo, string][] = [
  ['governs', 'Governs (v12-13)'], ['rank', 'Rank (v14-15)'], ['colour', 'Colour (v16-17)'], ['deity', 'Deity (v18)'], ['sex', 'Sex (v19)'],
  ['element', 'Element (v20)'], ['caste', 'Class (v21, v41-44)'], ['guna', 'Guna (v22)'], ['nature', 'Description (v23-30)'], ['dhatu', 'Body part (v31)'],
  ['abode', 'Place (v32)'], ['period', 'Period (v33, v46)'], ['taste', 'Taste (v34)'], ['tree', 'Trees (v39-40)'], ['cloth', 'Cloth (v41-44)'],
  ['season', 'Season (v45-46)'], ['group', 'Group (v47)'],
]

export function BasicsSection({ natal, birth, sb }: { natal: ChartData; birth: BirthInput; sb: ShadbalaResult }) {
  const vela = useMemo(() => kalavelas(natal, birth, sb), [natal, birth, sb])
  const vighatis = (((natal.jd - 2440587.5) * 86400000) - sb.times.sunrise) / 24000
  const prana = pranapada(natal.placements.sun.lon, vighatis)
  const house = (lon: number) => ((Math.floor(lon / 30) - natal.lagnaIdx + 12) % 12) + 1

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <h3 className={h3}>Benefic or malefic in this chart (v11)</h3>
        <table className="w-full min-w-[520px] border-collapse">
          <thead><tr><th className={th}>Planet</th><th className={th}>By the verse</th><th className={th}>Used by the app</th><th className={th}>Older fixed list</th></tr></thead>
          <tbody>{GRAHA_ORDER.map((id) => {
            const v = ch3Nature(natal, id), used = natureOf(natal, id), old = fixedNature(id)
            return <tr key={id} className="border-t border-white/5"><td className={td}>{GRAHAS[id].name}</td><td className={td}>{v.nature} ({v.why}){v.note ? ` ${v.note}` : ''}</td><td className={td}>{used}</td><td className={`${td} ${old === used ? '' : 'text-amber-300'}`}>{old}</td></tr>
          })}</tbody>
        </table>
      </div>

      <div className="overflow-x-auto">
        <h3 className={h3}>Sign strength by degree (v49-54, v59-60)</h3>
        <table className="w-full min-w-[520px] border-collapse">
          <thead><tr><th className={th}>Planet</th><th className={th}>Position</th><th className={th}>Status</th><th className={th}>Good / bad share</th></tr></thead>
          <tbody>{SEVEN.map((id) => {
            const p = natal.placements[id], s = degreeStatus(id, p.rashiIdx, p.degInSign), g = goodShare(s)
            return <tr key={id} className="border-t border-white/5"><td className={td}>{GRAHAS[id].name}</td><td className={`${td} font-mono`}>{posText(p.lon)}</td><td className={td}>{s}</td><td className={`${td} font-mono`}>{(g * 100).toFixed(1)}% / {((1 - g) * 100).toFixed(1)}%</td></tr>
          })}</tbody>
        </table>
      </div>

      <div className="overflow-x-auto">
        <h3 className={h3}>Kalavelas (v66-70) and Pranapada (v71-74)</h3>
        <table className="w-full min-w-[420px] border-collapse">
          <thead><tr><th className={th}>Point</th><th className={th}>Position</th><th className={th}>House</th></tr></thead>
          <tbody>{[...vela, { name: 'Pranapada', lon: prana }].map((u) => <tr key={u.name} className="border-t border-white/5"><td className={td}>{u.name}</td><td className={`${td} font-mono`}>{posText(u.lon)}</td><td className={td}>{house(u.lon)}</td></tr>)}</tbody>
        </table>
        <p className="mt-1 text-[12px] text-slate-400">The verse calls the birth {PRANAPADA_GOOD_HOUSES.includes(house(prana)) ? 'auspicious' : 'inauspicious'} by Pranapada's house. It is very sensitive to the birth time: one minute moves it 5 degrees.</p>
      </div>

      <div>
        <h3 className={h3}>Planetary strength (v35-38)</h3>
        {STRENGTH_NOTES.map((t) => <p key={t} className="text-[12.5px] text-slate-300">{t}</p>)}
      </div>

      <div className="space-y-1.5">
        <h3 className={h3}>What each planet stands for</h3>
        <p className="text-[11.5px] text-mute">The book's own wording and social classes, in brief. A blank means the text gives nothing.</p>
        {GRAHA_ORDER.map((id) => (
          <details key={id} className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
            <summary className="cursor-pointer text-[12.5px] font-semibold" style={{ color: GRAHAS[id].color }}>{GRAHAS[id].sym} {GRAHAS[id].name}</summary>
            {ROWS.map(([k, label]) => PLANET_INFO[id][k] ? <p key={k} className="text-[12.5px] text-slate-300"><b className="text-white">{label}:</b> {PLANET_INFO[id][k]}</p> : null)}
          </details>
        ))}
      </div>
    </div>
  )
}