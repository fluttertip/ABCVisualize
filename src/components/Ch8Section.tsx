import { useState } from 'react'
import type { ChartData } from '../lib/chart'
import { GRAHAS, GRAHA_ORDER, RASHIS } from '../lib/constants'
import { planetRasiAspects, signAspects } from '../bphs/calc/rasiAspects'

const th = 'px-2 py-1 text-left text-[10.5px] font-semibold uppercase tracking-wider text-slate-500'
const td = 'px-2 py-1.5 text-[12.5px] text-slate-300 align-top'
const h3 = 'mb-1 text-[12px] font-semibold text-white'
/** v6-9: places round the circle, in degrees anticlockwise from east (Aries and Taurus east, Cancer and Leo north). */
const ANGLE = [-11, 11, 45, 79, 101, 135, 169, 191, 225, 259, 281, 315]
const xy = (sign: number, r: number) => ({ x: 160 + r * Math.cos((ANGLE[sign] * Math.PI) / 180), y: 160 - r * Math.sin((ANGLE[sign] * Math.PI) / 180) })

export function Ch8Section({ natal }: { natal: ChartData }) {
  const [sel, setSel] = useState(natal.lagnaIdx)
  const P = natal.placements
  const seen = signAspects(sel)

  return (
    <div className="space-y-4">
      <div>
        <h3 className={h3}>Sign aspect diagram (v1-3, v6-9)</h3>
        <p className="mb-1 text-[11.5px] text-mute">Tap a sign to see the three signs it aspects. North is at the top and east on the right.</p>
        <svg viewBox="0 0 320 320" className="mx-auto w-full max-w-[340px]" role="group" aria-label="Sign aspects">
          <circle cx="160" cy="160" r="128" fill="none" stroke="currentColor" className="text-slate-700" />
          {seen.map((s) => { const a = xy(sel, 112), b = xy(s, 112); return <line key={s} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#38bdf8" strokeWidth="1.5" /> })}
          {RASHIS.map((r, i) => {
            const p = xy(i, 128), on = i === sel, hit = seen.includes(i)
            return (
              <g key={r.en} className="cursor-pointer" role="button" tabIndex={0} aria-label={r.en} aria-pressed={on} onClick={() => setSel(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSel(i) }}>
                <circle cx={p.x} cy={p.y} r="15" fill={on ? '#0369a1' : hit ? '#164e63' : '#0f172a'} stroke={r.color} />
                <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="11" fill="#e2e8f0">{r.en.slice(0, 3)}</text>
              </g>
            )
          })}
        </svg>
        <p className="text-center text-[12.5px] text-slate-300">{RASHIS[sel].en} aspects {seen.map((s) => RASHIS[s].en).join(', ')}.</p>
      </div>

      <div className="overflow-x-auto">
        <h3 className={h3}>Planets through their signs (v4-5)</h3>
        <p className="mb-1 text-[11.5px] text-mute">This is a different system from the usual planetary aspects used elsewhere in the app.</p>
        <table className="w-full min-w-[480px] border-collapse">
          <thead><tr><th className={th}>Planet</th><th className={th}>Sign</th><th className={th}>Signs aspected</th><th className={th}>Planets aspected</th></tr></thead>
          <tbody>{GRAHA_ORDER.map((id) => (
            <tr key={id} className="border-t border-white/5">
              <td className={td}>{GRAHAS[id].name}</td><td className={td}>{RASHIS[P[id].rashiIdx].en}</td>
              <td className={td}>{signAspects(P[id].rashiIdx).map((s) => RASHIS[s].en).join(', ')}</td>
              <td className={td}>{planetRasiAspects(natal, id).map((g) => GRAHAS[g].name).join(', ') || 'none'}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    </div>
  )
}