/** Body tables and notes of ch.12 and ch.17, shown under houses 1 and 6 in "Your reading". */
import type { ChartData } from '../lib/chart'
import { GRAHAS, GrahaId } from '../lib/constants'
import { bodyMarks, coilLimbs, limbRows, risingDecanate } from '../bphs/calc/bodyMap'
import { houseContext } from '../bphs/houseConditions'
import { CH17_RELATIVES, RelativeRule, partOf } from '../bphs/rules/ch17'
import { SIGN_INFO } from '../bphs/rules/ch4'
import { ExperimentalBox } from './ExperimentalBox'

const p = 'text-[12.5px] text-slate-300'

export function HouseExtras({ house, natal, ratios, mandiSign }: { house: number; natal: ChartData; ratios: Partial<Record<GrahaId, number>>; mandiSign: number }) {
  if (house === 1) {
    const coil = coilLimbs(natal)
    return (
      <ExperimentalBox title="body and birth notes (ch.12 v8-15)">
        <p className={p}>If the birth "coil" line (v8) is listed above, its limb is {coil.sign} (rising sign) or {coil.navamsa} (rising Navamsa).</p>
        <p className={`${p} mt-2 font-semibold`}>Marks on the body (v15), rising decanate {risingDecanate(natal) + 1} of 3</p>
        {bodyMarks(natal).map((m) => <p key={m.id} className={p}>{GRAHAS[m.id].name}: {m.limb}, {m.side}, {m.mark}</p>)}
        <p className={`${p} mt-2 font-semibold`}>Limbs of the houses (v12-14)</p>
        {limbRows(natal).map((l) => <p key={l.house} className={p}>House {l.house}: {l.limb}, {l.side}</p>)}
      </ExperimentalBox>
    )
  }
  if (house === 6) {
    const ctx = houseContext(natal, ratios, 'lagna', { mandiSign })
    return (
      <ExperimentalBox title="body parts named (ch.17 v2-5)">
        <p className={p}>For the ulcer line (v2), the limb of the 6th sign is the {SIGN_INFO[(natal.lagnaIdx + 5) % 12].limb.toLowerCase()}.</p>
        {ctx.match(CH17_RELATIVES).map((r) => <p key={r.id} className={p}>{r.effect}: {partOf(ctx.idOf((r as RelativeRule).who))}.</p>)}
      </ExperimentalBox>
    )
  }
  return null
}