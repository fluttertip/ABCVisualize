import { useMemo } from 'react'
import type { ChartData } from '../lib/chart'
import { GRAHAS, GrahaId } from '../lib/constants'
import { houseContext, HouseRule } from '../bphs/houseConditions'
import { judgeHouse } from '../bphs/calc/houseJudge'
import { bodyMarks, coilLimbs, limbRows, risingDecanate } from '../bphs/calc/bodyMap'
import { CH12_BIRTH, CH12_BODY, CH12_HEALTH } from '../bphs/rules/ch12'
import { HouseVerdict } from './Ch11Section'

const th = 'px-2 py-1 text-left text-[10.5px] font-semibold uppercase tracking-wider text-slate-500'
const td = 'px-2 py-1.5 text-[12.5px] text-slate-300 align-top'
const h3 = 'mb-1 text-[12px] font-semibold text-white'
const note = 'mb-1 text-[11.5px] leading-snug text-mute'

function Lines({ rules, extra }: { rules: HouseRule[]; extra?: (r: HouseRule) => string }) {
  if (!rules.length) return <p className="text-[12.5px] text-slate-400">No line applies.</p>
  return <>{rules.map((r) => <p key={r.id} className="text-[12.5px] text-slate-300"><b className="text-white">{r.effect}</b>{extra?.(r)} <span className="text-slate-400">{r.formed} (v{r.verses})</span></p>)}</>
}

export function Ch12Section({ natal, ratios }: { natal: ChartData; ratios: Partial<Record<GrahaId, number>> }) {
  const data = useMemo(() => {
    const lagna = houseContext(natal, ratios), moon = houseContext(natal, ratios, 'moon')
    return { asc: lagna.match([...CH12_BODY, ...CH12_HEALTH]), moon: moon.match(CH12_BODY), birth: lagna.match(CH12_BIRTH) }
  }, [natal, ratios])
  const coil = coilLimbs(natal)

  return (
    <div className="space-y-4">
      <p className={note}>BPHS ch.12: what the old book says about the first house. It is not a medical statement. Lines can disagree; the book gives no way to choose. The wording assumes a male chart.</p>
      <HouseVerdict j={judgeHouse(natal, 1, ratios)} />

      <div><h3 className={h3}>From the ascendant (v1-7)</h3><Lines rules={data.asc} /></div>
      <div>
        <h3 className={h3}>From the Moon's sign (v11)</h3>
        <p className={note}>The same lines, with the Moon's sign read as the ascendant.</p>
        <Lines rules={data.moon} />
      </div>
      <div>
        <h3 className={h3}>Matters of birth (v8-10)</h3>
        <Lines rules={data.birth} extra={(r) => (r.id === '12-v8-coil' ? ` Limb: ${coil.sign} (rising sign) or ${coil.navamsa} (rising Navamsa).` : '')} />
      </div>

      <div className="overflow-x-auto">
        <h3 className={h3}>Marks on the body (v15)</h3>
        <p className={note}>Rising decanate: {risingDecanate(natal) + 1} of 3. Each planet points to the limb of its house: malefics to ulcers or scars, benefics to marks.</p>
        <table className="w-full min-w-[420px] border-collapse">
          <thead><tr><th className={th}>Planet</th><th className={th}>Limb</th><th className={th}>Side</th><th className={th}>Kind</th></tr></thead>
          <tbody>{bodyMarks(natal).map((m) => <tr key={m.id} className="border-t border-white/5"><td className={td}>{GRAHAS[m.id].name}</td><td className={td}>{m.limb}</td><td className={td}>{m.side}</td><td className={td}>{m.mark}</td></tr>)}</tbody>
        </table>
      </div>

      <div className="overflow-x-auto">
        <h3 className={h3}>Limbs of the twelve houses (v12-14)</h3>
        <table className="w-full min-w-[320px] border-collapse">
          <thead><tr><th className={th}>House</th><th className={th}>Limb</th><th className={th}>Side</th></tr></thead>
          <tbody>{limbRows(natal).map((l) => <tr key={l.house} className="border-t border-white/5"><td className={td}>{l.house}</td><td className={td}>{l.limb}</td><td className={td}>{l.side}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  )
}