import { useMemo } from 'react'
import { BirthInput, ChartData, birthMinute, computeChart } from '../lib/chart'
import { bhavaSet } from '../lib/chalit'
import { GRAHAS, RASHIS } from '../lib/constants'
import { fmtDMS } from '../lib/math'
import type { ShadbalaResult } from '../lib/shadbala'
import { gulika } from '../lib/classical'
import { SIGN_INFO, signClass } from '../bphs/rules/ch4'
import { nisheka } from '../bphs/calc/nisheka'

const th = 'px-2 py-1 text-left text-[10.5px] font-semibold uppercase tracking-wider text-slate-500'
const td = 'px-2 py-1.5 text-[12.5px] text-slate-300 align-top'
const h3 = 'mb-1 text-[12px] font-semibold text-white'
const posText = (lon: number) => { const s = Math.floor(lon / 30) % 12; return `${RASHIS[s].en} ${fmtDMS(lon - s * 30)}` }

export function SignsSection({ natal, birth, sb }: { natal: ChartData; birth: BirthInput; sb: ShadbalaResult }) {
  const n = useMemo(() => {
    const set = bhavaSet(natal, 'sripati')
    const lord = RASHIS[natal.lagnaIdx].lord
    const r = nisheka({
      saturnLon: natal.placements.saturn.lon, gulikaLon: gulika(natal, birth, sb).lon,
      ascCusp: set.bhavas[0].mid, ninthCusp: set.bhavas[8].mid,
      lagnaLordLon: natal.placements[lord].lon, moonDegInSign: natal.placements.moon.degInSign,
    })
    const then = computeChart(birth, { minuteOfDay: birthMinute(birth), dayOffset: 0, yearOffset: 0, hourOffset: 0, minuteOffset: -r.days * 1440 }, 'sidereal')
    const date = new Date((then.jd - 2440587.5) * 86400000 + birth.tz * 3600000).toISOString().slice(0, 10)
    return { ...r, lord, lagna: then.lagnaLon, date, method: set.method }
  }, [natal, birth, sb])

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <h3 className={h3}>Body of Time, counted from your ascendant (v4)</h3>
        <p className="mb-1 text-[11.5px] text-mute">The verse counts from Aries for the body of Time. Counting from the ascendant for a person comes from the translator's note.</p>
        <table className="w-full min-w-[420px] border-collapse">
          <thead><tr><th className={th}>House</th><th className={th}>Sign</th><th className={th}>Body part</th><th className={th}>Planets</th></tr></thead>
          <tbody>{SIGN_INFO.map((part, i) => <tr key={part.limb} className="border-t border-white/5"><td className={td}>{i + 1}</td><td className={td}>{RASHIS[(natal.lagnaIdx + i) % 12].en}</td><td className={td}>{part.limb}</td><td className={td}>{natal.byHouse[i + 1].map((g) => GRAHAS[g].name).join(', ')}</td></tr>)}</tbody>
        </table>
      </div>

      <div className="space-y-1.5">
        <h3 className={h3}>The twelve signs (v5-24)</h3>
        {SIGN_INFO.map((s, i) => {
          const k = signClass(i)
          return (
            <details key={s.limb} className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
              <summary className="cursor-pointer text-[12.5px] font-semibold text-white">{RASHIS[i].sym} {RASHIS[i].en} <span className="text-slate-400">· {GRAHAS[RASHIS[i].lord].name}</span></summary>
              <p className="text-[12.5px] text-slate-300">{k.quality} · {k.nature} · {k.sex} · {k.temperament} (v5)</p>
              <p className="text-[12.5px] text-slate-300">{[`Strong by ${s.strong.toLowerCase()}`, s.rising && `rises with ${s.rising.toLowerCase()}`, s.direction && `${s.direction.toLowerCase()} direction`, s.guna, s.colour, `${s.build.toLowerCase()} build`, `feet: ${s.feet.toLowerCase()}`].filter(Boolean).join(' · ')}</p>
              <p className="text-[12.5px] text-slate-300">{s.features} (v{s.verses})</p>
            </details>
          )
        })}
      </div>

      <div className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5 text-[12.5px] text-slate-300">
        <h3 className={h3}>Nisheka (conception) lagna (v25-30)</h3>
        <p>Saturn to Gulika: {n.a.toFixed(2)}°. Ascendant cusp to 9th cusp: {n.b.toFixed(2)}°. Moon's degrees: {n.invisible ? `${n.c.toFixed(2)}° (added, as ${GRAHAS[n.lord].name}, the ascendant lord, is in the invisible half)` : 'not added, as the ascendant lord is in the visible half'}.</p>
        <p>Total: <b className="text-white">{n.days.toFixed(2)} days</b> before birth, around {n.date}. Ascendant then: <b className="text-white">{posText(n.lagna)}</b>.</p>
        <p className="mt-1 text-[11.5px] text-mute">This is only the book's arithmetic, not the real date of conception. One degree is taken as one day. The translator then converts to solar days with a table that was not attached; in his example that made the gap about 4 days shorter. Cusps used: {n.method} houses.</p>
      </div>
    </div>
  )
}
