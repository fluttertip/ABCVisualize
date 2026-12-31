import { useMemo } from 'react'
import type { ChartData } from '../lib/chart'
import { GRAHAS, GRAHA_ORDER, RASHIS } from '../lib/constants'
import { ALSO_FROM, BHAVA_NAMES, HOUSE_GROUPS, VARGA_USE } from '../bphs/rules/ch7'
import { VARGA_NAMES } from '../bphs/rules/ch6'
import { bhavaNotes, dasaGrade, effectBand, horaEffects, sunDistanceShare, vimsopaka } from '../bphs/calc/vimsopaka'

const th = 'px-2 py-1 text-left text-[10.5px] font-semibold uppercase tracking-wider text-slate-500'
const td = 'px-2 py-1.5 text-[12.5px] text-slate-300 align-top'
const h3 = 'mb-1 text-[12px] font-semibold text-white'
const SCHEMES: [string, string][] = [['shad', 'Shad (6)'], ['sapta', 'Sapta (7)'], ['dasa', 'Dasa (10)'], ['shodasa', 'Shodasa (16)']]

export function Ch7Section({ natal }: { natal: ChartData }) {
  const rows = useMemo(() => vimsopaka(natal), [natal])
  const hora = useMemo(() => horaEffects(natal), [natal])
  const bhava = useMemo(() => bhavaNotes(natal), [natal])
  const P = natal.placements

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <h3 className={h3}>Vimsopaka strength out of 20 (v17-32)</h3>
        <p className="mb-1 text-[11.5px] text-mute">Under each figure: the v26-27 band and the v30-32 grade for the planet's dasa (grade ranges are the translator's). The last column (v28-29) is 0% with the Sun and 100% opposite it. The Sapta Varga figures of v17-19 are read in sign order; the translator's table, which orders them differently, is an alternative.</p>
        <table className="w-full min-w-[620px] border-collapse">
          <thead><tr><th className={th}>Planet</th>{SCHEMES.map(([k, l]) => <th key={k} className={th}>{l}</th>)}<th className={th}>Distance from Sun</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.id} className="border-t border-white/5">
              <td className={td}>{GRAHAS[r.id].name}</td>
              {SCHEMES.map(([k]) => <td key={k} className={td}><b className="text-white">{r.scores[k].toFixed(2)}</b><div className="text-[10.5px] text-slate-400">{effectBand(r.scores[k])} · {dasaGrade(r.scores[k])}</div></td>)}
              <td className={td}>{r.id === 'sun' ? '·' : `${(sunDistanceShare(P[r.id].lon, P.sun.lon) * 100).toFixed(0)}%`}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>

      <div className="overflow-x-auto">
        <h3 className={h3}>Hora effects (v13-16)</h3>
        <table className="w-full min-w-[520px] border-collapse">
          <thead><tr><th className={th}>Planet</th><th className={th}>Hora</th><th className={th}>Gives marked effects there</th><th className={th}>Hora strong for the sign</th><th className={th}>Part of hora</th><th className={th}>Part of decanate</th></tr></thead>
          <tbody>{hora.map((r) => <tr key={r.id} className="border-t border-white/5"><td className={td}>{GRAHAS[r.id].name}</td><td className={td}>{r.hora}</td><td className={td}>{r.pronounced ? 'yes' : 'no'}</td><td className={td}>{r.powerfulHora ? 'yes' : 'no'}</td><td className={td}>{r.horaPhase}</td><td className={td}>{r.decanatePhase}</td></tr>)}</tbody>
        </table>
        <p className="mt-1 text-[12px] text-slate-400">In the Trimsamsa the Sun acts like Mars and the Moon like Venus.</p>
      </div>

      <div className="overflow-x-auto">
        <h3 className={h3}>Houses through their lords (v6-8)</h3>
        <p className="mb-1 text-[11.5px] text-mute">A lord in a malefic Shashtiamsa (translator's list) weakens its house. A lord in a benefic's Shodasamsa makes it flourish. Where both apply, the book gives no way to choose.</p>
        <table className="w-full min-w-[420px] border-collapse">
          <thead><tr><th className={th}>House</th><th className={th}>Lord</th><th className={th}>Weakened</th><th className={th}>Flourishes</th></tr></thead>
          <tbody>{bhava.map((b) => <tr key={b.house} className="border-t border-white/5"><td className={td}>{b.house} {BHAVA_NAMES[b.house - 1]}</td><td className={td}>{GRAHAS[b.lord].name}</td><td className={td}>{b.diminished ? 'yes' : ''}</td><td className={td}>{b.flourishes ? 'yes' : ''}</td></tr>)}</tbody>
        </table>
      </div>

      <div className="overflow-x-auto">
        <h3 className={h3}>Houses also counted from a planet (v39-43)</h3>
        <p className="mb-1 text-[11.5px] text-mute">Judge the house from the ascendant, the same house from the planet, and both lords.</p>
        <table className="w-full min-w-[520px] border-collapse">
          <thead><tr><th className={th}>Topic</th><th className={th}>Counted from</th><th className={th}>Sign and lord</th><th className={th}>Planets there</th></tr></thead>
          <tbody>{ALSO_FROM.map((a) => {
            const sign = (P[a.from].rashiIdx + a.house - 1) % 12
            return <tr key={`${a.from}${a.house}`} className="border-t border-white/5"><td className={td}>{a.topic}</td><td className={td}>house {a.house} from {GRAHAS[a.from].name}</td><td className={td}>{RASHIS[sign].en}, {GRAHAS[RASHIS[sign].lord].name}</td><td className={td}>{GRAHA_ORDER.filter((g) => P[g].rashiIdx === sign).map((g) => GRAHAS[g].name).join(', ')}</td></tr>
          })}</tbody>
        </table>
      </div>

      <div>
        <h3 className={h3}>House groups and names (v33-38)</h3>
        {HOUSE_GROUPS.map(([n, h]) => <p key={n} className="text-[12.5px] text-slate-300"><b className="text-white">{n}:</b> {h.join(', ')}</p>)}
        <p className="text-[12.5px] text-slate-300"><b className="text-white">Names 1-12:</b> {BHAVA_NAMES.join(', ')}</p>
      </div>

      <div>
        <h3 className={h3}>What each division is used for (v1-8)</h3>
        {Object.keys(VARGA_USE).map(Number).map((n) => <p key={n} className="text-[12.5px] text-slate-300"><b className="text-white">D{n} {VARGA_NAMES[n]}:</b> {VARGA_USE[n]}</p>)}
      </div>
    </div>
  )
}