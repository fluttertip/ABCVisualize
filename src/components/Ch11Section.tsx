import { useMemo } from 'react'
import type { ChartData } from '../lib/chart'
import { GRAHAS } from '../lib/constants'
import { judgeAll, HouseJudgement, Standing } from '../bphs/calc/houseJudge'
import { HOUSE_TOPICS } from '../bphs/rules/ch11'

const STANDING: Record<Standing, [string, string]> = {
  prospers: ['Signs of prosperity', 'text-emerald-300'], suffers: ['Signs of harm', 'text-rose-300'],
  both: ['Signs of both', 'text-amber-200'], neither: ['No test applies', 'text-slate-400'],
}

/** One house judged by ch.11 v14-16. Also used by the later house chapters. */
export function HouseVerdict({ j }: { j: HouseJudgement }) {
  const info = HOUSE_TOPICS[j.house - 1]
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
      <div className="text-[12px]">
        <b className="text-white">House {j.house}</b>
        <span className="text-slate-400"> · lord {GRAHAS[j.lord].name} · </span>
        <b className={STANDING[j.standing][1]}>{STANDING[j.standing][0]}</b>
      </div>
      <p className="text-[11.5px] text-mute">v{info.verses}: {info.topics.join(', ')}.</p>
      {j.good.map((r) => <p key={r.id} className="text-[12.5px] text-slate-300"><span className="text-emerald-300">For:</span> {r.formed}</p>)}
      {j.bad.map((r) => <p key={r.id} className="text-[12.5px] text-slate-300"><span className="text-rose-300">Against:</span> {r.formed}</p>)}
    </div>
  )
}

export function Ch11Section({ natal }: { natal: ChartData }) {
  const all = useMemo(() => judgeAll(natal), [natal])
  return (
    <div className="space-y-2">
      <p className="text-[11.5px] leading-snug text-mute">
        BPHS ch.11: what each house stands for (v2-13) and the tests for whether it thrives or suffers (v14-16). The book does not say which test
        outweighs another, so both sides are listed. The stages of the house lord are defined as in the translator's note. Planetary war is not checked.
      </p>
      {all.map((j) => <HouseVerdict key={j.house} j={j} />)}
    </div>
  )
}