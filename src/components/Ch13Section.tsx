// src/components/Ch13Section.tsx
import { useMemo } from 'react'
import type { ChartData } from '../lib/chart'
import type { GrahaId } from '../lib/constants'
import { houseContext, HouseRule } from '../bphs/houseConditions'
import { judgeHouse } from '../bphs/calc/houseJudge'
import { CH13_EYES, CH13_SPEECH, CH13_WEALTH } from '../bphs/rules/ch13'
import { HouseVerdict } from './Ch11Section'

const h3 = 'mb-1 text-[12px] font-semibold text-white'
const note = 'text-[11.5px] leading-snug text-mute'

function Lines({ rules }: { rules: HouseRule[] }) {
  if (!rules.length) return <p className="text-[12.5px] text-slate-400">No line applies.</p>
  return <>{rules.map((r) => <p key={r.id} className="text-[12.5px] text-slate-300"><b className="text-white">{r.effect}</b> <span className="text-slate-400">{r.formed} (v{r.verses})</span></p>)}</>
}

export function Ch13Section({ natal, ratios }: { natal: ChartData; ratios: Partial<Record<GrahaId, number>> }) {
  const data = useMemo(() => {
    const ctx = houseContext(natal, ratios)
    return { wealth: ctx.match(CH13_WEALTH), eyes: ctx.match(CH13_EYES), speech: ctx.match(CH13_SPEECH) }
  }, [natal, ratios])

  return (
    <div className="space-y-4">
      <p className={note}>BPHS ch.13, verses 1-13: what the old book says about the second house. It is not financial or medical advice. Lines can disagree; the book gives no way to choose.</p>
      <HouseVerdict j={judgeHouse(natal, 2, ratios)} />
      <div><h3 className={h3}>Wealth (v1-11)</h3><Lines rules={data.wealth} /></div>
      <div><h3 className={h3}>Eyes (v12)</h3><Lines rules={data.eyes} /></div>
      <div><h3 className={h3}>Speech and health (v13)</h3><Lines rules={data.speech} /></div>
    </div>
  )
}