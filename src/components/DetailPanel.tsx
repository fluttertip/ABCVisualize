import { useMemo } from 'react'
import { HouseLayers } from './HouseLayers'
import { Link } from 'react-router-dom'
import { ChartData, birthMinute, computeChart } from '../lib/chart'
import { shadbala } from '../lib/shadbala'
import { useChartData } from '../lib/useChartData'
import { judgeHouse } from '../bphs/calc/houseJudge'
import { GRAHAS, GRAHA_ORDER, GrahaId, RASHIS } from '../lib/constants'
import { HOUSE_GUIDE } from '../data/housesGuide'
import { GOOD_FROM_MOON } from '../lib/timing'
import { useChart } from '../store/useChart'
import { readHouse, Tone, Yoga } from '../lib/houseReading'

/**
 * SECTION 3 = the house guide for the house selected in the chart (click a house, or use the number buttons here).
 * Only what the chart does not already show: the meaning of the house (Core / Secondary / Minor), the planets that are favoured in it,
 * and what sits in this house in YOUR chart. Aspects are the arrows on the chart, the dasha is Section 5, so neither is repeated.
 */
const ordinal = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`

/** classical Dig bala: the house in which a planet is directionally strongest */
const DIG_BALA: Record<number, GrahaId[]> = { 1: ['jupiter', 'mercury'], 4: ['moon', 'venus'], 7: ['saturn'], 10: ['sun', 'mars'] }
const UPACHAYA_PLANETS: GrahaId[] = ['sun', 'mars', 'saturn', 'rahu']

const P = ({ id }: { id: GrahaId }) => (
  <span className="mr-2 inline-block whitespace-nowrap font-semibold" style={{ color: GRAHAS[id].color }}>{GRAHAS[id].sym} {GRAHAS[id].name}</span>
)

function Tier({ title, hint, items, start, strong, open }: { title: string; hint: string; items: string[]; start: number; strong?: boolean; open?: boolean }) {
  if (!items.length) return null
  return (
    <details open={open} className="group mt-3">
      <summary className="flex cursor-pointer list-none items-baseline gap-2 py-0.5 [&::-webkit-details-marker]:hidden">
        <span className="text-[10px] text-slate-500 transition group-open:rotate-90">▶</span>
        <span className="text-[11.5px] font-semibold uppercase tracking-wider text-white">{title}</span>
        <span className="text-[11px] text-mute">{hint}</span><span className="ml-auto text-[10.5px] text-slate-500">{items.length}</span>
      </summary>
      <ol className="mt-1 divide-y divide-white/5 rounded-lg border border-white/10 bg-white/[0.02]">
        {items.map((t, i) => (
          <li key={i} className="flex gap-2.5 px-2.5 py-1.5">
            <span className="w-5 shrink-0 text-right font-mono text-[10.5px] leading-[1.35rem] text-slate-500">{start + i}</span>
            <span className={strong ? 'text-[13.5px] font-medium leading-snug text-white' : 'text-[12.5px] leading-snug text-slate-300'}>{t}</span>
          </li>
        ))}
      </ol>
    </details>
  )
}

const Fact = ({ k, v }: { k: string; v: React.ReactNode }) => (
  <div className="border-t border-white/10 py-1.5 first:border-t-0">
    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{k}</div>
    <div className="text-[12.5px] leading-snug text-slate-200">{v}</div>
  </div>
)

const TONE: Record<Tone, string> = { good: 'border-emerald-400/40 bg-emerald-400/10 text-emerald-200', bad: 'border-rose-400/40 bg-rose-400/10 text-rose-200', mixed: 'border-amber-400/40 bg-amber-400/10 text-amber-200', info: 'border-white/15 bg-white/[0.04] text-slate-300' }
const DOT: Record<Tone, string> = { good: 'bg-emerald-400', bad: 'bg-rose-400', mixed: 'bg-amber-400', info: 'bg-slate-500' }
const Chip = ({ tone, children }: { tone: Tone; children: React.ReactNode }) => <span className={`inline-block rounded border px-1.5 py-0.5 text-[10.5px] font-medium ${TONE[tone]}`}>{children}</span>

/** a closable block; same look for every section of the panel */
function Block({ title, hint, children, open = true, count }: { title: string; hint?: string; children: React.ReactNode; open?: boolean; count?: number }) {
  return (
    <details open={open} className="group mt-3 rounded-lg border border-white/10 bg-white/[0.02]">
      <summary className="flex cursor-pointer list-none items-baseline gap-2 px-2.5 py-1.5 [&::-webkit-details-marker]:hidden">
        <span className="text-[10px] text-slate-500 transition group-open:rotate-90">▶</span>
        <span className="text-[11.5px] font-semibold uppercase tracking-wider text-white">{title}</span>
        {hint && <span className="text-[11px] text-mute">{hint}</span>}
        {count != null && <span className="ml-auto text-[10.5px] text-slate-500">{count}</span>}
      </summary>
      <div className="border-t border-white/10 px-2.5 py-2">{children}</div>
    </details>
  )
}

function YogaRow({ y }: { y: Yoga }) {
  return (
    <li className="py-1.5 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center gap-1.5"><span className="text-[13px] font-semibold text-white">{y.name}</span><Chip tone={y.tone}>{y.tone === 'good' ? 'favourable' : y.tone === 'bad' ? 'challenging' : 'mixed'}</Chip>{y.weak && <Chip tone="mixed">weakened</Chip>}</div>
      <p className="mt-0.5 text-[11.5px] leading-snug text-slate-400">{y.formed}</p>
      <p className="mt-0.5 text-[12.5px] leading-snug text-slate-200">{y.meaning}</p>
      {y.weak && <p className="mt-0.5 text-[11.5px] leading-snug text-amber-200/90">{y.weak}</p>}
    </li>
  )
}

const STANDING = { prospers: 'Signs of prosperity', suffers: 'Signs of harm', both: 'Signs of both', neither: 'No test applies' }

export function DetailPanel({ chart }: { chart: ChartData; birthChart?: ChartData }) {
  const h = useChart((s) => s.selectedHouse)
  const pick = (n: number) => useChart.getState().select(n)
  const g = HOUSE_GUIDE[h - 1]
  const r = useMemo(() => readHouse(chart, h), [chart, h])
  const dig = DIG_BALA[h] ?? []
  const { birth } = useChartData()
  const natal = useMemo(() => computeChart(birth, { minuteOfDay: birthMinute(birth), dayOffset: 0, yearOffset: 0, hourOffset: 0, minuteOffset: 0 }, 'sidereal'), [birth])
  const judgement = useMemo(() => judgeHouse(natal, h, Object.fromEntries(shadbala(natal, birth).rows.map((x) => [x.id, x.ratio]))).standing, [natal, birth, h])
  const upachaya = g.groups.includes('Upachaya')
  const transit = GRAHA_ORDER.filter((id) => GOOD_FROM_MOON[id].includes(h))

  return (
    <aside className="slim-scroll h-full overflow-y-auto overflow-x-hidden pl-2 pr-0 xl:max-h-[calc(100vh-170px)]">
      {/* house picker: stays at the top while the guide scrolls */}
      <div className="sticky top-0 z-10 -mx-1 mb-2 bg-[#0a0e16]/90 px-1 pb-1.5 pt-0.5 backdrop-blur">
        <div className="flex flex-wrap gap-1" role="group" aria-label="Choose a house">
          {HOUSE_GUIDE.map((x) => (
            <button key={x.n} onClick={() => pick(x.n)} aria-pressed={x.n === h} title={`${ordinal(x.n)} house · ${x.names}`}
              className={`grid h-7 min-w-[1.75rem] flex-1 place-items-center rounded-md border font-mono text-[12px] font-semibold transition ${x.n === h ? 'border-white/30 bg-white/15 text-white' : 'border-transparent bg-white/[0.04] text-slate-400 hover:bg-white/[0.09] hover:text-white'}`}>{x.n}</button>
          ))}
        </div>
      </div>

      <header className="mb-2">
        <h3 className="text-[17px] font-semibold leading-tight text-white">{ordinal(h)} House <span className="text-slate-400">· {g.names}</span></h3>
        <div className="mt-1.5 flex flex-wrap gap-1">{g.groups.map((x) => <span key={x} className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10.5px] text-slate-300">{x}</span>)}</div>
      </header>

      {/* ch.11 v14-16, on the birth chart, the same test "Your reading" uses */}
      <div className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Birth chart, BPHS ch.11 v14-16</span>
        <div className="text-[15px] font-semibold text-white">{STANDING[judgement]}</div>
        <p className="mt-0.5 text-[12px] leading-snug text-slate-400">Reasons are under Your reading, Houses.</p>
      </div>

      <Block title="What your chart says" hint="meaning, not position" count={r.findings.length}>
        <ul className="space-y-2">
          {r.findings.map((f, i) => (
            <li key={i} className="flex gap-2"><i className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${DOT[f.tone]}`} /><div><div className="text-[12px] font-semibold text-white">{f.head}</div><p className="text-[12.5px] leading-snug text-slate-300">{f.text}</p></div></li>
          ))}
        </ul>
      </Block>

      <Block title="How strong each planet is" hint="dignity, combust, retrograde" count={r.states.length}>
        <ul className="space-y-2.5">
          {r.states.map((s) => (
            <li key={s.id}>
              <div className="flex flex-wrap items-center gap-1.5"><span className="text-[12.5px] font-semibold" style={{ color: GRAHAS[s.id].color }}>{GRAHAS[s.id].sym} {GRAHAS[s.id].name}</span><span className="text-[10.5px] text-slate-500">{s.role}</span>{s.tags.map((t) => <Chip key={t.label} tone={t.tone}>{t.label}</Chip>)}</div>
              {s.lines.map((l, i) => <p key={i} className="mt-0.5 text-[12.5px] leading-snug text-slate-300">{l}</p>)}
            </li>
          ))}
        </ul>
      </Block>

      <Block title="Yogas touching this house" hint="combinations" count={r.yogasHere.length}>
        {r.yogasHere.length ? <ul className="divide-y divide-white/5">{r.yogasHere.map((y, i) => <YogaRow key={i} y={y} />)}</ul> : <p className="text-[12.5px] text-slate-400">No classical yoga in this chart involves this house.</p>}
        {r.yogasElse.length > 0 && (
          <details className="group mt-2 border-t border-white/10 pt-1.5">
            <summary className="cursor-pointer list-none text-[11.5px] text-mute hover:text-white [&::-webkit-details-marker]:hidden"><span className="mr-1 inline-block text-[9px] transition group-open:rotate-90">▶</span>Other yogas in this chart ({r.yogasElse.length})</summary>
            <ul className="mt-1.5 divide-y divide-white/5">{r.yogasElse.map((y, i) => <YogaRow key={i} y={y} />)}</ul>
          </details>
        )}
      </Block>

      <Block title="What this house needs" hint="from the rules above" count={r.needs.length}>
        <ul className="space-y-1.5">{r.needs.map((t, i) => <li key={i} className="flex gap-2 text-[12.5px] leading-snug text-slate-200"><span className="text-slate-500">→</span>{t}</li>)}</ul>
        <details className="group mt-2 border-t border-white/10 pt-1.5">
          <summary className="cursor-pointer list-none text-[11.5px] text-mute hover:text-white [&::-webkit-details-marker]:hidden"><span className="mr-1 inline-block text-[9px] transition group-open:rotate-90">▶</span>What else shapes this house</summary>
          <ul className="mt-1.5 space-y-1">{r.factors.map((f) => <li key={f.label} className="flex gap-2 text-[11.5px] leading-snug text-slate-400"><span><b className="text-slate-300">{f.label}:</b> {f.text}</span></li>)}</ul>
        </details>
      </Block>

      <HouseLayers chart={chart} h={h} />

      <Block title={`How to read the ${ordinal(h)} house`} hint="the rules classics use for it" open={false}>
        <ul className="space-y-1.5">{r.lens.map((t, i) => <li key={i} className="flex gap-2 text-[12.5px] leading-snug text-slate-300"><span className="text-slate-500">•</span>{t}</li>)}</ul>
      </Block>

      {(dig.length > 0 || upachaya || transit.length > 0) && (
        <Block title="Planets favoured here" hint="classical rules" open={false}>
          {dig.length > 0 && <Fact k="Directional strength (Dig bala)" v={<>{dig.map((id) => <P key={id} id={id} />)}<span className="text-slate-400">strongest in this house</span></>} />}
          {upachaya && <Fact k="Upachaya house: grows with time" v={<>{UPACHAYA_PLANETS.map((id) => <P key={id} id={id} />)}<span className="text-slate-400">(natural malefics) are said to do well here</span></>} />}
          {transit.length > 0 && <Fact k="When transiting, counted from your Moon" v={<>{transit.map((id) => <P key={id} id={id} />)}<span className="text-slate-400">give good results in this house</span></>} />}
        </Block>
      )}

      <Tier title="Core" hint="the main meaning" items={g.core} start={1} strong open />
      <Tier title="Secondary" hint="strong, but not the main meaning" items={g.secondary} start={g.core.length + 1} open />
      <Tier title="Minor" hint="small items and body links" items={g.minor} start={g.core.length + g.secondary.length + 1} />
      {g.books && (
        <div className="mt-3 rounded-lg border border-dashed border-white/15 px-2.5 py-2">
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-500">Some books also say</div>
          <p className="mt-0.5 text-[12.5px] leading-snug text-slate-300">{g.books}</p>
        </div>
      )}
      <Link to={`/learn/${h}`} className="mb-4 mt-3 block text-[12px] text-mute underline-offset-2 hover:text-white hover:underline">Open the full guide: derived houses, where books disagree →</Link>
    </aside>
  )
}