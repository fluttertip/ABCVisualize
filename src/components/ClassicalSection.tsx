import { useMemo, useState } from 'react'
import { birthMinute, computeChart } from '../lib/chart'
import { GRAHAS, GrahaId, RASHIS } from '../lib/constants'
import { fmtDMS } from '../lib/math'
import { shadbala } from '../lib/shadbala'
import { useChartData } from '../lib/useChartData'
import { PADA_MEANING, SEVEN, allPadas, avasthas, charaKarakas, gulika, ishtaKashta, nabhasa, ordN, relations, specialLagnas, sunUpagrahas } from '../lib/classical'
import { match } from '../bphs/engine'
import { lordFactsOf } from '../bphs/facts'
import { CH24 } from '../bphs/rules/ch24'
import { lordReport } from '../bphs/lordReport'
import { LongevitySection } from './LongevitySection'
import { BasicsSection } from './BasicsSection'
import { SignsSection } from './SignsSection'
import { Ch6Section } from './Ch6Section'
import { Ch7Section } from './Ch7Section'
import { Ch8Section } from './Ch8Section'
import { Ch11Section } from './Ch11Section'
import { Ch12Section } from './Ch12Section'
import { Ch13Section } from './Ch13Section'

type Tab = 'rel' | 'upa' | 'ava' | 'ik' | 'kar' | 'pad' | 'nab' | 'bl' | 'lon' | 'ch3' | 'ch4' | 'ch6' | 'ch7' | 'ch8' | 'ch11' | 'ch12' | 'ch13'
const TABS: [Tab, string][] = [['rel', 'Friendships'], ['upa', 'Upagrahas & lagnas'], ['ava', 'Avasthas'], ['ik', 'Ishta / Kashta'], ['kar', 'Karakas'], ['pad', 'Padas'], ['nab', 'Nabhasa yogas'], ['bl', 'House lords'], ['lon', 'Longevity'], ['ch3', 'Planet basics (Ch.3)'], ['ch4', 'Signs (Ch.4)'], ['ch6', 'Divisions (Ch.6)'], ['ch7', 'Using divisions (Ch.7)'], ['ch8', 'Sign aspects (Ch.8)'], ['ch11', 'Judging houses (Ch.11)'], ['ch12', 'First house (Ch.12)'], ['ch13', 'Second house (Ch.13)']]
const REL_COLOR: Record<string, string> = { 'Great friend': '#34d399', Friend: '#86efac', Neutral: '#cbd5e1', Enemy: '#fda4af', 'Great enemy': '#fb7185' }
const th = 'px-2 py-1 text-left text-[10.5px] font-semibold uppercase tracking-wider text-slate-500'
const td = 'px-2 py-1.5 text-[12.5px] text-slate-300 align-top'
const Note = ({ children }: { children: React.ReactNode }) => <p className="mb-2 text-[11.5px] leading-snug text-mute">{children}</p>
const Pl = ({ id }: { id: GrahaId }) => <span className="whitespace-nowrap font-semibold" style={{ color: GRAHAS[id].color }}>{GRAHAS[id].sym} {GRAHAS[id].name}</span>
const posText = (lon: number) => { const s = Math.floor(lon / 30) % 12; return `${RASHIS[s].en} ${fmtDMS(lon - s * 30)}` }
const houseOf = (lon: number, lagna: number) => ((Math.floor(lon / 30) - lagna + 12) % 12) + 1

export function ClassicalSection() {
  const { birth } = useChartData()
  const [tab, setTab] = useState<Tab>('rel')
  const natal = useMemo(() => computeChart(birth, { minuteOfDay: birthMinute(birth), dayOffset: 0, yearOffset: 0, hourOffset: 0, minuteOffset: 0 }, 'sidereal'), [birth])
  const sb = useMemo(() => shadbala(natal, birth), [natal, birth])
  const ratios = useMemo(() => Object.fromEntries(sb.rows.map((r) => [r.id, r.ratio])), [sb])
  const rel = useMemo(() => relations(natal), [natal])
  const upa = useMemo(() => sunUpagrahas(natal), [natal])
  const gul = useMemo(() => gulika(natal, birth, sb), [natal, birth, sb])
  const lag = useMemo(() => specialLagnas(natal, sb), [natal, sb])
  const ava = useMemo(() => avasthas(natal), [natal])
  const ik = useMemo(() => ishtaKashta(sb), [sb])
  const kar = useMemo(() => charaKarakas(natal), [natal])
  const pad = useMemo(() => allPadas(natal), [natal])
  const nab = useMemo(() => nabhasa(natal), [natal])
  const lords = useMemo(() => {
    const ratios = Object.fromEntries(sb.rows.map((r) => [r.id, r.ratio]))
    return lordReport(natal.lagnaIdx, (id) => natal.placements[id].house, match(CH24, lordFactsOf(natal, ratios)), ratios)
  }, [natal, sb])
  const hs = (lon: number) => houseOf(lon, natal.lagnaIdx)

  return (
    <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-3 sm:p-4">
      <div className="mb-1 text-[11px] font-medium uppercase tracking-wider text-mute">Section 8</div>
      <h2 className="text-[15px] font-semibold text-white">Classical extras (BPHS)</h2>
      <p className="mb-3 text-[11px] text-mute">Sidereal Lahiri · counted from your birth moment. Rules follow the Brihat Parashara Hora Shastra, written as short plain-language rules.</p>
      <div className="mb-3 flex flex-wrap gap-1.5" role="tablist">
        {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={`btn !py-1 text-[11.5px] ${tab === k ? '!border-white/25 !bg-white/12 !text-white' : ''}`} onClick={() => setTab(k)}>{l}</button>)}
      </div>

      {tab === 'rel' && (
        <div className="overflow-x-auto">
          <Note>Natural friendship is fixed. Temporary friendship depends on the chart: a planet in the 2nd, 3rd, 4th, 10th, 11th or 12th from another is its temporary friend, else an enemy. Combined: friend + friend = great friend, friend + enemy = neutral, and so on. Read the row planet's view of the column planet.</Note>
          <table className="w-full min-w-[560px] border-collapse"><thead><tr><th className={th} />{SEVEN.map((b) => <th key={b} className={th}>{GRAHAS[b].short}</th>)}</tr></thead>
            <tbody>{SEVEN.map((a) => <tr key={a} className="border-t border-white/5"><td className={td}><Pl id={a} /></td>{SEVEN.map((b) => a === b ? <td key={b} className={td}>·</td> : <td key={b} className={td} title={`natural ${rel[a][b].natural}, temporary ${rel[a][b].temporary}`}><span style={{ color: REL_COLOR[rel[a][b].result] }}>{rel[a][b].result.replace('Great ', 'G. ')}</span></td>)}</tr>)}</tbody></table>
        </div>
      )}

      {tab === 'upa' && (
        <div className="space-y-4">
          <div>
            <h3 className="mb-1 text-[12px] font-semibold text-white">Upagrahas (shadow points)</h3>
            <Note>Five come from the Sun's position by fixed offsets (v61-64). Gulika is the degree rising at the start of Saturn's share of the day or night (v66-70). The other Kalavelas are on the Planet basics tab.</Note>
            <table className="w-full border-collapse"><thead><tr><th className={th}>Point</th><th className={th}>Position</th><th className={th}>House</th><th className={th}>Meaning</th></tr></thead>
              <tbody>{[...upa, { name: 'Gulika', lon: gul.lon, note: `Saturn's ${ordN(gul.part)} share of the ${sb.times.dayBirth ? 'day' : 'night'}. Taken at the start of that share (v70).` }].map((u) => <tr key={u.name} className="border-t border-white/5"><td className={`${td} font-semibold text-white`}>{u.name}</td><td className={`${td} font-mono`}>{posText(u.lon)}</td><td className={td}>{hs(u.lon)}</td><td className={td}>{u.note}</td></tr>)}</tbody></table>
          </div>
          <div>
            <h3 className="mb-1 text-[12px] font-semibold text-white">Special lagnas</h3>
            <table className="w-full border-collapse"><thead><tr><th className={th}>Lagna</th><th className={th}>Position</th><th className={th}>House</th><th className={th}>Use</th></tr></thead>
              <tbody>{lag.map((u) => <tr key={u.name} className="border-t border-white/5"><td className={`${td} font-semibold text-white`}>{u.name}</td><td className={`${td} font-mono`}>{posText(u.lon)}</td><td className={td}>{hs(u.lon)}</td><td className={td}>{u.note}</td></tr>)}</tbody></table>
          </div>
        </div>
      )}

      {tab === 'ava' && (
        <div className="overflow-x-auto">
          <Note>Avasthas are the planet's "state of life". Baladi from degree in sign, Jagradadi from dignity, Lajjitadi from company, house and aspect. Deeptadi and Sayanadi states are not included yet.</Note>
          <table className="w-full min-w-[640px] border-collapse"><thead><tr><th className={th}>Planet</th><th className={th}>Age (Baladi)</th><th className={th}>Wakefulness (Jagradadi)</th><th className={th}>Mood (Lajjitadi)</th></tr></thead>
            <tbody>{SEVEN.map((id) => <tr key={id} className="border-t border-white/5"><td className={td}><Pl id={id} /></td><td className={td}><b className="text-white">{ava[id].baladi.name}</b><br />{ava[id].baladi.text}</td><td className={td}><b className="text-white">{ava[id].jagradadi.name}</b><br />{ava[id].jagradadi.text}</td><td className={td}>{ava[id].lajjitadi.length ? ava[id].lajjitadi.map((l) => <div key={l.name} className="mb-1"><b className="text-white">{l.name}</b>: {l.text}</div>) : <span className="text-slate-500">No special mood</span>}</td></tr>)}</tbody></table>
        </div>
      )}

      {tab === 'ik' && (
        <div className="overflow-x-auto">
          <Note>Ishta (good) = √(Uchcha bala × Cheshta bala). Kashta (bad) = √((60 − Uchcha) × (60 − Cheshta)). If Ishta is more than Kashta the planet gives mostly good results in its periods; the bigger the gap, the clearer it is.</Note>
          <table className="w-full min-w-[480px] border-collapse"><thead><tr><th className={th}>Planet</th><th className={th}>Uchcha</th><th className={th}>Cheshta</th><th className={th}>Ishta</th><th className={th}>Kashta</th><th className={th}>Verdict</th></tr></thead>
            <tbody>{ik.map((r) => <tr key={r.id} className="border-t border-white/5"><td className={td}><Pl id={r.id} /></td><td className={`${td} font-mono`}>{r.uchcha.toFixed(1)}</td><td className={`${td} font-mono`}>{r.chesta.toFixed(1)}</td><td className={`${td} font-mono text-emerald-300`}>{r.ishta.toFixed(1)}</td><td className={`${td} font-mono text-rose-300`}>{r.kashta.toFixed(1)}</td><td className={td}>{Math.abs(r.net) < 5 ? 'Balanced: mixed results' : r.net > 0 ? 'Mostly good results' : 'Mostly testing results'}</td></tr>)}</tbody></table>
        </div>
      )}

      {tab === 'kar' && (
        <div className="space-y-3">
          <Note>Chara karakas rank the seven planets by degree inside their sign. The highest degree is the Atmakaraka (soul planet). The Navamsa sign of the Atmakaraka is the Karakamsa, a key lagna for the soul's direction.</Note>
          <table className="w-full border-collapse"><thead><tr><th className={th}>Karaka</th><th className={th}>Planet</th><th className={th}>Degree</th><th className={th}>Meaning</th></tr></thead>
            <tbody>{kar.rows.map((r) => <tr key={r.id} className="border-t border-white/5"><td className={`${td} font-semibold text-white`}>{r.name}</td><td className={td}><Pl id={r.id} /></td><td className={`${td} font-mono`}>{fmtDMS(r.deg)}</td><td className={td}>{r.meaning}</td></tr>)}</tbody></table>
          <div className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5 text-[12.5px] text-slate-300"><b className="text-white">Karakamsa:</b> {RASHIS[kar.karakamsa.sign].en} (the {ordN(kar.karakamsa.house)} house from your Lagna){kar.karakamsa.occupants.length ? `. Planets in this sign in your birth chart: ${kar.karakamsa.occupants.map((g) => GRAHAS[g].name).join(', ')}.` : '.'}</div>
        </div>
      )}

      {tab === 'pad' && (
        <div className="overflow-x-auto">
          <Note>The pada (arudha) of a house is its "image": how that area looks to the world, which can differ from what is real. Count from the house to its lord, then count the same distance again. If that lands on the house itself or its 7th, take the 10th from it.</Note>
          <table className="w-full min-w-[520px] border-collapse"><thead><tr><th className={th}>House</th><th className={th}>Pada falls in</th><th className={th}>Meaning</th></tr></thead>
            <tbody>{pad.map((p) => <tr key={p.h} className="border-t border-white/5"><td className={`${td} font-semibold text-white`}>{ordN(p.h)}</td><td className={td}>{ordN(p.pada)} house · {RASHIS[(natal.lagnaIdx + p.pada - 1) % 12].en}</td><td className={td}>{PADA_MEANING[p.h]}</td></tr>)}</tbody></table>
        </div>
      )}

      {tab === 'bl' && (
        <div className="space-y-2">
          <Note>What BPHS ch.24 says about each house lord's placement. This is the old book's statement, including harsh lines on death, children and character; it is not a prediction about a real person. The wording assumes a male chart. Some lines apply only if a condition is met.</Note>
          <Note>Verses 145-148: judge these by the planet's strength (full, half or a quarter of the effect for full, medium or negligible strength). A planet ruling two houses gives results for both; contrary results cancel, different ones both happen. The text does not define the three strength levels or which results are contrary, so the app shows every line and grades or cancels none. The Shadbala figure is for your own judgement (1.00 = required minimum).</Note>
          {lords.map((g) => (
            <div key={g.planet} className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
              <div className="text-[12px]"><Pl id={g.planet} /> <span className="text-slate-400">rules the {g.houses.map(ordN).join(' and ')} · in the {ordN(g.placed)}{g.ratio === undefined ? '' : ` · Shadbala ${g.ratio.toFixed(2)}`}</span></div>
              {g.lines.map((r) => <p key={r.id} className="text-[12.5px] text-slate-300"><b className="text-white">{r.name}</b> (v{r.verses}): {r.effect}</p>)}
              {g.silent.map((h) => <p key={h} className="text-[12.5px] text-slate-500">Lord of {h}: no line applies, as the verse's condition is not met.</p>)}
            </div>
          ))}
        </div>
      )}

      {tab === 'lon' && <LongevitySection natal={natal} sb={sb} />}

      {tab === 'ch3' && <BasicsSection natal={natal} birth={birth} sb={sb} />}

      {tab === 'ch4' && <SignsSection natal={natal} birth={birth} sb={sb} />}

      {tab === 'ch6' && <Ch6Section natal={natal} sb={sb} />}

      {tab === 'ch7' && <Ch7Section natal={natal} />}

      {tab === 'ch8' && <Ch8Section natal={natal} />}

      {tab === 'ch11' && <Ch11Section natal={natal} />}

      {tab === 'ch12' && <Ch12Section natal={natal} ratios={ratios} />}

      {tab === 'ch13' && <Ch13Section natal={natal} ratios={ratios} />}

      {tab === 'nab' && (
        <div className="space-y-2">
          <Note>Nabhasa yogas look only at the shape of the seven planets (no Rahu/Ketu): sign types (Asraya), kendra benefic/malefic groups (Dala), house patterns (Akriti) and how many signs are used (Sankhya, checked only when no Akriti yoga forms).</Note>
          {nab.length ? nab.map((y) => <div key={y.name} className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5"><div className="flex items-baseline gap-2"><span className="text-[13px] font-semibold text-white">{y.name}</span><span className="text-[10.5px] uppercase tracking-wider text-slate-500">{y.group}</span></div><p className="text-[11.5px] text-slate-400">{y.formed}</p><p className="text-[12.5px] text-slate-200">{y.meaning}</p></div>) : <p className="text-[12.5px] text-slate-400">No Nabhasa yoga forms in this chart.</p>}
        </div>
      )}
    </section>
  )
}