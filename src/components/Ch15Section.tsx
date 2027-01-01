// src/components/Ch15Section.tsx
import { useMemo } from 'react'
import type { ChartData } from '../lib/chart'
import type { GrahaId } from '../lib/constants'
import { houseContext, HouseRule } from '../bphs/houseConditions'
import { judgeHouse } from '../bphs/calc/houseJudge'
import { CH15_COMFORTS, CH15_PEOPLE, CH15_VEHICLES } from '../bphs/rules/ch15'
import { HouseVerdict } from './Ch11Section'

const h3 = 'mb-1 text-[12px] font-semibold text-white'
const note = 'text-[11.5px] leading-snug text-mute'

function Lines({ rules }: { rules: HouseRule[] }) {
  if (!rules.length) return <p className="text-[12.5px] text-slate-400">No line applies.</p>
  return <>{rules.map((r) => <p key={r.id} className="text-[12.5px] text-slate-300"><b className="text-white">{r.effect}</b> <span className="text-slate-400">{r.formed} (v{r.verses})</span></p>)}</>
}

export function Ch15Section({ natal, ratios }: { natal: ChartData; ratios: Partial<Record<GrahaId, number>> }) {
  const data = useMemo(() => {
    const ctx = houseContext(natal, ratios)
    return { comforts: ctx.match(CH15_COMFORTS), people: ctx.match(CH15_PEOPLE), vehicles: ctx.match(CH15_VEHICLES) }
  }, [natal, ratios])

  return (
    <div className="space-y-4">
      <p className={note}>BPHS ch.15: what the old book says about the fourth house. These are the book's statements, not predictions about health or safety. Lines can disagree; the book gives no way to choose. Some verses may be missing at the end of the chapter.</p>
      <HouseVerdict j={judgeHouse(natal, 4, ratios)} />
      <div><h3 className={h3}>Home and property (v2-4, 8)</h3><Lines rules={data.comforts} /></div>
      <div><h3 className={h3}>Mother, relatives and speech (v5-7, 9)</h3><Lines rules={data.people} /></div>
      <div><h3 className={h3}>Vehicles (v10-14)</h3><Lines rules={data.vehicles} /></div>
    </div>
  )
}