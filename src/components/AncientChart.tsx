import { useMemo, useState } from 'react'
import { MatchChart } from './MatchChart'
import { PlaceBox } from './SkyFinder'
import { calDateToJd, fmtCal, fmtYear, jdToCal, toAstroYear } from '../lib/calendar'
import { chartAtJd } from '../lib/customChart'
import { useAnalysis } from '../store/useAnalysis'

const num = (t: string) => (t.trim() === '' ? NaN : Number(t))
const DIM = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

/** Part 4: type any date from the distant past (or future) and see the chart for it. Use it to check a date from a book or a search result. */
export function AncientChart() {
  const st = useAnalysis()
  const [year, setYear] = useState('5114'), [era, setEra] = useState<'CE' | 'BCE'>('BCE'), [month, setMonth] = useState('1'), [day, setDay] = useState('10')
  const [time, setTime] = useState('12:00'), [clock, setClock] = useState<'lmt' | 'ut'>('lmt'), [cal, setCal] = useState<'auto' | 'julian' | 'gregorian'>('auto')
  const [jd, setJd] = useState<number | null>(null), [err, setErr] = useState('')
  const [withNak, setWithNak] = useState(false)

  const show = () => {
    const y = num(year), m = num(month), d = num(day), [hh, mm] = time.split(':').map(Number)
    if (!Number.isInteger(y) || y < 1 || y > 20000) return setErr('Year: a whole number from 1 to 20,000.')
    if (!Number.isInteger(m) || m < 1 || m > 12) return setErr('Month: 1 to 12.')
    if (!Number.isInteger(d) || d < 1 || d > DIM[m - 1]) return setErr(`Day: 1 to ${DIM[m - 1] ?? 31} for that month.`)
    if (!Number.isFinite(hh) || !Number.isFinite(mm)) return setErr('Time: use hours and minutes, for example 12:00.')
    if (!(Math.abs(st.lat) <= 90 && Math.abs(st.lon) <= 180)) return setErr('Check the latitude and longitude.')
    setErr('')
    const j = calDateToJd(toAstroYear(y, era), m, d, hh, mm, clock === 'lmt' ? st.lon / 15 : 0, cal === 'auto' ? null : cal === 'julian')
    setJd(j)
  }
  const back = useMemo(() => (jd === null ? '' : fmtCal(jd, st.lon / 15)), [jd, st.lon])
  const ay = jd === null ? 0 : Math.abs(jdToCal(jd).year)
  const useAsTarget = () => {
    if (jd === null) return
    st.loadChart(chartAtJd(jd, st.lat, st.lon, st.ayShift), withNak)
    st.set({ use: { ...st.use, sun: true, moon: true, mars: true, mercury: true, jupiter: true, venus: true, saturn: true, rahu: true, lagna: true }, lagnaMode: 'fixed' })
    document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section id="ancient" className="mt-14 scroll-mt-4">
      <div className="text-[11px] font-medium uppercase tracking-wider text-violet-400/80">Part 4</div>
      <h2 className="text-xl font-semibold text-white">Chart for any date, even tens of thousands of years ago</h2>
      <p className="mt-0.5 max-w-2xl text-[13px] text-mute">Type a date, a time and a place, and get the real sky for that moment. Use it to test a date from a book, or to check a result from the search above.</p>
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="grid grid-cols-[minmax(0,1fr)_5rem] gap-2">
            <div><label className="label">Year</label><input className="input font-mono" inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value)} /></div>
            <div><label className="label">Era</label><select className="input" value={era} onChange={(e) => setEra(e.target.value as 'CE' | 'BCE')}><option>BCE</option><option>CE</option></select></div>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-2">
            <div><label className="label">Month</label><select className="input" value={month} onChange={(e) => setMonth(e.target.value)}>{['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select></div>
            <div><label className="label">Day</label><input className="input font-mono" inputMode="numeric" value={day} onChange={(e) => setDay(e.target.value)} /></div>
            <div><label className="label">Time</label><input className="input font-mono" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div><label className="label">The time is</label><select className="input" value={clock} onChange={(e) => setClock(e.target.value as 'lmt' | 'ut')}><option value="lmt">Local mean time at the place</option><option value="ut">Universal Time (UT)</option></select></div>
            <div><label className="label">Calendar</label><select className="input" value={cal} onChange={(e) => setCal(e.target.value as 'auto' | 'julian' | 'gregorian')}><option value="auto">Automatic (Julian before 1582)</option><option value="julian">Always Julian</option><option value="gregorian">Always Gregorian (proleptic)</option></select></div>
          </div>
          <div><div className="mb-1.5 text-[13px] font-semibold text-white">Place</div><PlaceBox /></div>
          {err && <div className="text-[12px] text-rose-400">{err}</div>}
          <button type="button" className="btn-primary" onClick={show}>Show the chart</button>
          <p className="text-[11px] text-slate-500">Many books give dates in the Julian calendar or just a year. Julian and Gregorian differ by days at these ages, which can change the Moon and the Lagna: try both if a date does not fit.</p>
        </div>
        <details className="min-w-0 self-start rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-[12.5px] leading-relaxed text-slate-300" open>
          <summary className="cursor-pointer text-[13px] font-semibold text-white">How far back can you trust it?</summary>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 marker:text-slate-600">
            <li><b>Up to about 3,000 years back:</b> reliable. Moon, Lagna and nakshatras can be trusted to within the uncertainty of the clock.</li>
            <li><b>3,000 to 10,000 years back</b> (Ram, Krishna, Buddha all sit here): the slow planets (Saturn, Jupiter, Rahu) are good. Sun, Mars, Venus, Mercury are good to about a degree. The Moon and the Lagna are rough, because nobody knows exactly how fast the Earth was spinning, so the clock time is uncertain by hours.</li>
            <li><b>Beyond about 10,000 years:</b> the planet tables run past their design range and the precession formula drifts. Treat as a curiosity, not as the real sky.</li>
            <li>Time zones did not exist: use local mean time (4 minutes per degree of longitude).</li>
          </ul>
        </details>
      </div>
      {jd !== null && (
        <div className="mt-5">
          <div className="text-[13px] text-slate-200">Showing: <b className="font-mono">{back}</b> <span className="text-slate-500">({fmtYear(jdToCal(jd, st.lon / 15).year)})</span></div>
          {ay > 10000 && <div className="mt-1 rounded-lg border border-rose-400/40 bg-rose-400/5 px-2.5 py-1.5 text-[12px] text-rose-200">More than 10,000 years from today: this is not a reliable sky.</div>}
          {ay > 3000 && ay <= 10000 && <div className="mt-1 rounded-lg border border-amber-400/30 bg-amber-400/5 px-2.5 py-1.5 text-[12px] text-amber-200">Moon and Lagna are approximate this far back; planets are fine.</div>}
          <MatchChart jd={jd} lat={st.lat} lon={st.lon} shift={st.ayShift} style={st.style} />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" className="btn" onClick={useAsTarget}>Use this chart as the search target (Part 1)</button>
            <label className="flex cursor-pointer items-center gap-2 text-[12px] text-slate-300"><input type="checkbox" checked={withNak} onChange={(e) => setWithNak(e.target.checked)} className="accent-cyan-400" />also copy nakshatra and pada</label>
          </div>
        </div>
      )}
    </section>
  )
}