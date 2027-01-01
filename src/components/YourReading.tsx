/** One view of the book rules that match this chart, grouped by topic. Built from bphs/registry.ts. */
import { ReactNode, useMemo, useState } from 'react'
import { birthMinute, computeChart } from '../lib/chart'
import { GRAHAS, RASHIS } from '../lib/constants'
import { shadbala } from '../lib/shadbala'
import { useChartData } from '../lib/useChartData'
import { gulika, ordN } from '../lib/classical'
import { findAll, TABLES, Topic } from '../bphs/registry'
import { houseView, topicView } from '../bphs/reading'
import { HOUSE_TOPICS } from '../bphs/rules/ch11'
import { CH34_REFERENCE } from '../bphs/rules/ch34'
import { ReadingLines } from './ReadingLines'
import { ExperimentalBox } from './ExperimentalBox'
import { HouseExtras } from './HouseExtras'
import { BasicsSection } from './BasicsSection'
import { SignsSection } from './SignsSection'
import { Ch6Section } from './Ch6Section'
import { Ch7Section } from './Ch7Section'
import { Ch8Section } from './Ch8Section'
import { LongevitySection } from './LongevitySection'

const TOPICS: [Topic, string][] = [['houses', 'Houses'], ['yogas', 'Yogas'], ['planets', 'Planets'], ['strength', 'Strength'], ['longevity', 'Longevity'], ['reference', 'Reference']]
const STANDING = { prospers: 'Signs of prosperity', suffers: 'Signs of harm', both: 'Signs of both', neither: 'No test applies' }
const h3 = 'mb-1 mt-3 text-[12px] font-semibold uppercase tracking-wider text-slate-400'
const pick = (on: boolean) => `btn !py-1 text-[12px] ${on ? '!border-white/25 !bg-white/12 !text-white' : ''}`

export function YourReading() {
  const { birth } = useChartData()
  const [topic, setTopic] = useState<Topic>('houses')
  const [house, setHouse] = useState(1)
  const [table, setTable] = useState<number | null>(null)
  const natal = useMemo(() => computeChart(birth, { minuteOfDay: birthMinute(birth), dayOffset: 0, yearOffset: 0, hourOffset: 0, minuteOffset: 0 }, 'sidereal'), [birth])
  const sb = useMemo(() => shadbala(natal, birth), [natal, birth])
  const input = useMemo(() => ({ ratios: Object.fromEntries(sb.rows.map((r) => [r.id, r.ratio])), mandiSign: Math.floor(gulika(natal, birth, sb).lon / 30) % 12 }), [natal, birth, sb])
  const found = useMemo(() => findAll({ chart: natal, ...input }), [natal, input])

  const view = houseView(found, house)
  const lordOf = (h: number) => RASHIS[(natal.lagnaIdx + h - 1) % 12].lord
  const lord = lordOf(house)
  const alsoRules = Array.from({ length: 12 }, (_, i) => i + 1).filter((h) => h !== house && lordOf(h) === lord)
  const tables: Record<number, () => ReactNode> = {
    3: () => <BasicsSection natal={natal} birth={birth} sb={sb} />,
    4: () => <SignsSection natal={natal} birth={birth} sb={sb} />,
    6: () => <Ch6Section natal={natal} sb={sb} />,
    7: () => <Ch7Section natal={natal} />,
    8: () => <Ch8Section natal={natal} />,
    34: () => <ul className="space-y-1.5">{CH34_REFERENCE.map(([v, text]) => <li key={text} className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5 text-[13px] text-slate-100">{text}<span className="mt-0.5 block text-[11.5px] text-slate-500">BPHS ch.34 v{v}</span></li>)}</ul>,
    43: () => <ExperimentalBox title="the book's arithmetic"><LongevitySection natal={natal} sb={sb} /></ExperimentalBox>,
  }
  const lines = topicView(found, topic)

  return (
    <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-3 sm:p-4">
      <h2 className="text-[17px] font-semibold text-white">Your reading</h2>
      <p className="mb-3 text-[11.5px] text-mute">From the BPHS chapters added so far, counted from your birth moment (sidereal Lahiri). Old book statements, not predictions. The wording assumes a male chart. Lines can disagree; the book does not always say which wins. The eighth-house chapter is incomplete after v13.</p>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {TOPICS.map(([k, l]) => <button key={k} type="button" aria-pressed={topic === k} className={pick(topic === k)} onClick={() => { setTopic(k); setTable(null) }}>{l}</button>)}
      </div>

      {topic === 'houses' && (
        <div>
          <div className="grid grid-cols-6 gap-1 sm:grid-cols-12">
            {HOUSE_TOPICS.map((t) => <button key={t.house} type="button" aria-pressed={house === t.house} className={pick(house === t.house)} onClick={() => setHouse(t.house)}>{t.house}</button>)}
          </div>
          {/* the key resets "show more" and closed boxes when the house changes */}
          <div key={house}>
            <p className="mt-2 text-[12.5px] text-slate-300"><b className="text-white">House {house}:</b> {HOUSE_TOPICS[house - 1].topics.join(', ')}.</p>
            <h3 className={h3}>Lord</h3>
            <p className="mb-1.5 text-[12.5px] text-slate-300">{GRAHAS[lord].name}, placed in the {ordN(natal.placements[lord].house)} house.{alsoRules.length ? ` It also rules house ${alsoRules.join(' and ')}, so read those too (ch.24 v145-148).` : ''}</p>
            <ReadingLines lines={view.lord} found={found} />
            <h3 className={h3}>Judgement: {STANDING[view.standing]}</h3>
            <ReadingLines lines={view.judgement} found={found} empty="Neither test in ch.11 v14-16 applies." />
            <h3 className={h3}>This house's rules</h3>
            <ReadingLines lines={view.rules} found={found} />
            <HouseExtras house={house} natal={natal} {...input} />
          </div>
        </div>
      )}

      {topic !== 'houses' && (
        <div key={topic}>
          {(topic === 'yogas' || lines.length > 0) && <ReadingLines lines={lines} found={found} />}
          {TABLES.filter((t) => t.topic === topic).map((t) => (
            <div key={t.chapter} className="mt-2">
              <button type="button" aria-expanded={table === t.chapter} className={pick(table === t.chapter)} onClick={() => setTable(table === t.chapter ? null : t.chapter)}>{t.title} (ch.{t.chapter})</button>
              {table === t.chapter && <div className="mt-2">{tables[t.chapter]?.()}</div>}
            </div>
          ))}
        </div>
      )}
    </section>
  )
}