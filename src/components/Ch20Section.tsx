// src/components/Ch20Section.tsx
import { useMemo } from 'react'
import type { ChartData } from '../lib/chart'
import type { GrahaId } from '../lib/constants'
import { houseContext } from '../bphs/houseConditions'
import { judgeHouse } from '../bphs/calc/houseJudge'
import { CH20_FATHER, CH20_FORTUNE, CH20_HARSH, CH20_LACK } from '../bphs/rules/ch20'
import { HouseVerdict } from './Ch11Section'
import { HarshBox, HouseLines, h3, note } from './HouseLines'

export function Ch20Section({ natal, ratios }: { natal: ChartData; ratios: Partial<Record<GrahaId, number>> }) {
  const data = useMemo(() => {
    const ctx = houseContext(natal, ratios)
    return { fortune: ctx.match(CH20_FORTUNE), father: ctx.match(CH20_FATHER), lack: ctx.match(CH20_LACK), harsh: ctx.match(CH20_HARSH) }
  }, [natal, ratios])

  return (
    <div className="space-y-4">
      <p className={note}>BPHS ch.20: what the old book says about the ninth house, mainly fortune and the father. These are not predictions. Lines can disagree.</p>
      <HouseVerdict j={judgeHouse(natal, 9, ratios)} />
      <div><h3 className={h3}>Fortune (v1-2, 10, 26-29)</h3><HouseLines rules={data.fortune} /></div>
      <div><h3 className={h3}>The father (v3-9, 11)</h3><HouseLines rules={data.father} /></div>
      <div><h3 className={h3}>Lack of fortune (v12, 30-31)</h3><HouseLines rules={data.lack} /></div>
      <HarshBox title="Harsh verses: loss of the father (v13-25)"><HouseLines rules={data.harsh} /></HarshBox>
    </div>
  )
}