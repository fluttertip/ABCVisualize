import { useMemo, useState } from 'react'
import type { ChartData } from '../lib/chart'
import { GRAHAS, GRAHA_ORDER, RASHIS } from '../lib/constants'
import type { ShadbalaResult } from '../lib/shadbala'
import { vargaPos } from '../lib/vargas'
import { SEVEN } from '../bphs/shared'
import { VARGA_GROUPS, VARGA_NAMES } from '../bphs/rules/ch6'
import { arudhaLords, partName, vargaGrades } from '../bphs/calc/vargaGrades'

const th = 'px-2 py-1 text-left text-[10.5px] font-semibold uppercase tracking-wider text-slate-500'
const td = 'px-2 py-1.5 text-[12.5px] text-slate-300 align-top'
const h3 = 'mb-1 text-[12px] font-semibold text-white'
const NAMED = Object.keys(VARGA_NAMES).map(Number).filter((n) => n > 2)

export function Ch6Section({ natal, sb }: { natal: ChartData; sb: ShadbalaResult }) {
  const [n, setN] = useState(9)
  const rows = useMemo(() => vargaGrades(natal, SEVEN, Object.fromEntries(sb.rows.map((r) => [r.id, r.ratio]))), [natal, sb])
  const points = [{ name: 'Ascendant', lon: natal.lagnaLon }, ...GRAHA_ORDER.map((id) => ({ name: GRAHAS[id].name, lon: natal.placements[id].lon }))]

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <h3 className={h3}>Varga grades (v42-53)</h3>
        <p className="mb-1 text-[11.5px] text-mute">
          A division is "good" when the planet is in its exaltation, moolatrikona or own sign, or in a sign of a lord of an angle from the Arudha ascendant
          (here: {arudhaLords(natal).map((id) => GRAHAS[id].name).join(', ')}). The figure in brackets leaves out the Arudha part.
        </p>
        <table className="w-full min-w-[620px] border-collapse">
          <thead><tr><th className={th}>Planet</th>{VARGA_GROUPS.map((g) => <th key={g.key} className={th}>{g.name}</th>)}<th className={th}>No grade because</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.id} className="border-t border-white/5">
              <td className={td}>{GRAHAS[r.id].name}</td>
              {VARGA_GROUPS.map((g) => <td key={g.key} className={td}>{r.groups[g.key].count} ({r.groups[g.key].strict}){r.groups[g.key].grade ? ` ${r.groups[g.key].grade}` : ''}</td>)}
              <td className={td}>{r.void.join(', ')}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>

      <div className="overflow-x-auto">
        <h3 className={h3}>Name of each part (v5-41)</h3>
        <select className="mb-1 rounded border border-white/10 bg-slate-900 px-2 py-1 text-[12px] text-slate-200" value={n} onChange={(e) => setN(Number(e.target.value))}>
          {NAMED.map((d) => <option key={d} value={d}>D{d} {VARGA_NAMES[d]}</option>)}
        </select>
        <table className="w-full min-w-[420px] border-collapse">
          <thead><tr><th className={th}>Point</th><th className={th}>Sign in D{n}</th><th className={th}>Deity or name</th></tr></thead>
          <tbody>{points.map((pt) => {
            const lon = pt.lon - (natal.frame === 'tropical' ? natal.ayanamsa : 0), part = partName(lon, n)
            return (
              <tr key={pt.name} className="border-t border-white/5">
                <td className={td}>{pt.name}</td><td className={td}>{RASHIS[vargaPos(lon, n).sign].en}</td>
                <td className={td}>{part?.name}{part?.malefic === undefined ? '' : part.malefic ? ' (malefic, translator)' : ' (benefic, translator)'}</td>
              </tr>
            )
          })}</tbody>
        </table>
      </div>
    </div>
  )
}