// src/components/Ch18Section.tsx
import { useMemo } from 'react'
import type { ChartData } from '../lib/chart'
import type { GrahaId } from '../lib/constants'
import { houseContext } from '../bphs/houseConditions'
import { judgeHouse } from '../bphs/calc/houseJudge'
import { CH18_LOSS, CH18_MARRIAGE, CH18_NUMBER, CH18_TIMING } from '../bphs/rules/ch18'
import { HouseVerdict } from './Ch11Section'
import { HarshBox, HouseLines, h3, note } from './HouseLines'

export function Ch18Section({ natal, ratios }: { natal: ChartData; ratios: Partial<Record<GrahaId, number>> }) {
  const data = useMemo(() => {
    const ctx = houseContext(natal, ratios)
    return { marriage: ctx.match(CH18_MARRIAGE), number: ctx.match(CH18_NUMBER), timing: ctx.match(CH18_TIMING), loss: ctx.match(CH18_LOSS) }
  }, [natal, ratios])

  return (
    <div className="space-y-4">
      <p className={note}>BPHS ch.18: what the old book says about the seventh house, written for a man's chart and for the customs of its time. It does not predict anyone's marriage. Lines can contradict each other; all are kept. Sexually explicit lines are left out.</p>
      <HouseVerdict j={judgeHouse(natal, 7, ratios)} />
      <div><h3 className={h3}>Marriage and spouse (v1-18)</h3><HouseLines rules={data.marriage} /></div>
      <div><h3 className={h3}>Number of marriages (v19-21)</h3><HouseLines rules={data.number} /></div>
      <div>
        <h3 className={h3}>Time of marriage (v23-34, 40-41)</h3>
        <p className={note}>The book comes from a time of child marriage. The translator says these ages do not suit modern life.</p>
        <HouseLines rules={data.timing} />
      </div>
      <HarshBox title="Loss of the spouse (v3, 17, 35-39, 42)"><HouseLines rules={data.loss} /></HarshBox>
    </div>
  )
}