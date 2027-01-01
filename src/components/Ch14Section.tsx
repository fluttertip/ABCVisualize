// src/components/Ch14Section.tsx
import { useMemo } from 'react'
import type { ChartData } from '../lib/chart'
import type { GrahaId } from '../lib/constants'
import { houseContext, HouseRule } from '../bphs/houseConditions'
import { judgeHouse } from '../bphs/calc/houseJudge'
import { CH14_ADVERSE, CH14_COBORN, CH14_GENERAL, CH14_SEX } from '../bphs/rules/ch14'
import { HouseVerdict } from './Ch11Section'

const h3 = 'mb-1 text-[12px] font-semibold text-white'
const note = 'text-[11.5px] leading-snug text-mute'

function Lines({ rules }: { rules: HouseRule[] }) {
  if (!rules.length) return <p className="text-[12.5px] text-slate-400">No line applies.</p>
  return <>{rules.map((r) => <p key={r.id} className="text-[12.5px] text-slate-300"><b className="text-white">{r.effect}</b> <span className="text-slate-400">{r.formed} (v{r.verses})</span></p>)}</>
}

export function Ch14Section({ natal, ratios }: { natal: ChartData; ratios: Partial<Record<GrahaId, number>> }) {
  const data = useMemo(() => {
    const ctx = houseContext(natal, ratios)
    return { general: ctx.match(CH14_GENERAL), sex: ctx.match(CH14_SEX), coborn: ctx.match(CH14_COBORN), adverse: ctx.match(CH14_ADVERSE) }
  }, [natal, ratios])

  return (
    <div className="space-y-4">
      <p className={note}>BPHS ch.14: what the old book says about the third house, mainly brothers and sisters. These are the book's statements, not facts about your family. Lines can disagree. Verse 15 says to weigh the strength of each combination first, but gives no measure.</p>
      <HouseVerdict j={judgeHouse(natal, 3, ratios)} />
      <div><h3 className={h3}>The third house (v1-3)</h3><Lines rules={data.general} /></div>
      <div>
        <h3 className={h3}>Brothers or sisters (v4)</h3>
        <p className={note}>If both kinds of line appear, the verse says both brothers and sisters.</p>
        <Lines rules={data.sex} />
      </div>
      <div><h3 className={h3}>Number and welfare (v5-13)</h3><Lines rules={data.coborn} /></div>
      <div><h3 className={h3}>Single planets in the third (v14)</h3><Lines rules={data.adverse} /></div>
    </div>
  )
}