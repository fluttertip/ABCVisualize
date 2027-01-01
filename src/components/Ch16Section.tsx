// src/components/Ch16Section.tsx
import { useMemo } from 'react'
import type { ChartData } from '../lib/chart'
import type { GrahaId } from '../lib/constants'
import { houseContext, HouseRule } from '../bphs/houseConditions'
import { judgeHouse } from '../bphs/calc/houseJudge'
import { CH16_CHILDREN, CH16_HARSH, CH16_NUMBER, CH16_TIMING } from '../bphs/rules/ch16'
import { HouseVerdict } from './Ch11Section'

const h3 = 'mb-1 text-[12px] font-semibold text-white'
const note = 'text-[11.5px] leading-snug text-mute'

function Lines({ rules }: { rules: HouseRule[] }) {
  if (!rules.length) return <p className="text-[12.5px] text-slate-400">No line applies.</p>
  return <>{rules.map((r) => <p key={r.id} className="text-[12.5px] text-slate-300"><b className="text-white">{r.effect}</b> <span className="text-slate-400">{r.formed} (v{r.verses})</span></p>)}</>
}

export function Ch16Section({ natal, ratios, mandiSign }: { natal: ChartData; ratios: Partial<Record<GrahaId, number>>; mandiSign: number }) {
  const data = useMemo(() => {
    const ctx = houseContext(natal, ratios, 'lagna', { mandiSign })
    return { children: ctx.match(CH16_CHILDREN), timing: ctx.match(CH16_TIMING), number: ctx.match(CH16_NUMBER), harsh: ctx.match(CH16_HARSH) }
  }, [natal, ratios, mandiSign])

  return (
    <div className="space-y-4">
      <p className={note}>BPHS ch.16: what the old book says about the fifth house, mainly children. A birth chart cannot tell whether someone can have children, how many, or who a parent is. For real concerns, speak to a doctor. Lines often disagree; the book gives no way to choose.</p>
      <HouseVerdict j={judgeHouse(natal, 5, ratios)} />
      <div><h3 className={h3}>Children (v1-3, 8-9, 11-13, 16-17)</h3><Lines rules={data.children} /></div>
      <div><h3 className={h3}>Ages named for a child (v18-20)</h3><Lines rules={data.timing} /></div>
      <div><h3 className={h3}>Number of children (v24-32)</h3><Lines rules={data.number} /></div>
      <details>
        <summary className="cursor-pointer text-[12px] font-semibold text-white">Harsh verses: loss of children and questions of birth</summary>
        <p className={note}>These are old statements that can be upsetting. They are not predictions about any real person. The translator says some of the birth combinations are cancelled under conditions that the text here does not give.</p>
        <Lines rules={data.harsh} />
      </details>
    </div>
  )
}