import { useState } from 'react'
import { DIAMOND_CELLS, GRAHAS, GrahaId, RASHIS, SOUTH_RASHI_POS } from '../lib/constants'
import { OUTER_INFO, OUTER_PLANETS, OuterPlanet, SEARCH_PLANETS, SearchPlanet } from '../lib/customChart'
import { Slot, useAnalysis } from '../store/useAnalysis'

interface Cell { house: number; sign: number; clip: string; cx: number; cy: number }
const pct = (n: number) => `${((n / 500) * 100).toFixed(2)}%`
function cellsOf(style: 'north' | 'south', lagnaSign: number): Cell[] {
  if (style === 'north') return DIAMOND_CELLS.map((c) => ({ house: c.num, sign: (lagnaSign + c.num - 1) % 12, cx: c.cx, cy: c.cy, clip: `polygon(${c.poly.split(' ').map((p) => { const [x, y] = p.split(',').map(Number); return `${pct(x)} ${pct(y)}` }).join(',')})` }))
  const out: Cell[] = []
  for (let r = 1; r <= 12; r++) {
    const [col, row] = SOUTH_RASHI_POS[r], w = 117, x = 16 + col * w, y = 16 + row * w
    out.push({ house: ((r - 1 - lagnaSign + 12) % 12) + 1, sign: r - 1, cx: x + w / 2, cy: y + w / 2 + 6, clip: `polygon(${pct(x)} ${pct(y)},${pct(x + w)} ${pct(y)},${pct(x + w)} ${pct(y + w)},${pct(x)} ${pct(y + w)})` })
  }
  return out
}

/**
 * Drag & drop input. Drag a planet from the tray onto a house; drag it back to the tray (or click it, then click the tray) to leave it out.
 * Planets that are not on the board are IGNORED by the search. On a phone, tap a planet, then tap a house.
 */
export function PlanetBoard() {
  const lagna = useAnalysis((s) => s.lagna), planets = useAnalysis((s) => s.planets), outer = useAnalysis((s) => s.outer), use = useAnalysis((s) => s.use)
  const showOuter = useAnalysis((s) => s.showOuter), style = useAnalysis((s) => s.style), mode = useAnalysis((s) => s.lagnaMode)
  const placeHouse = useAnalysis((s) => s.placeHouse), unplace = useAnalysis((s) => s.unplace), setPick = useAnalysis((s) => s.setPick), clear = useAnalysis((s) => s.clearBoard)
  const [sel, setSel] = useState<Slot | null>(null), [over, setOver] = useState<number | 'tray' | null>(null)
  const slots: Slot[] = [...SEARCH_PLANETS, ...(showOuter ? OUTER_PLANETS : [])]
  const signOf = (s: Slot) => (s === 'uranus' || s === 'neptune' ? outer[s as OuterPlanet].sign : planets[s as SearchPlanet].sign)
  const houseOf = (s: Slot) => ((signOf(s) - lagna.sign + 12) % 12) + 1
  const meta = (s: Slot) => (s === 'uranus' || s === 'neptune' ? { sym: OUTER_INFO[s].sym, short: OUTER_INFO[s].short, color: OUTER_INFO[s].color, name: OUTER_INFO[s].name } : { sym: GRAHAS[s as GrahaId].sym, short: GRAHAS[s as GrahaId].short, color: GRAHAS[s as GrahaId].color, name: GRAHAS[s as GrahaId].name })
  const cells = cellsOf(style, lagna.sign)
  const placed = slots.filter((s) => use[s]), tray = slots.filter((s) => !use[s])

  const chip = (s: Slot, ghost = false) => {
    const m = meta(s), on = sel === s
    return (
      <button key={s + (ghost ? 'g' : '')} type="button" draggable={!ghost} disabled={ghost}
        onDragStart={(e) => { e.dataTransfer.setData('text/plain', s); e.dataTransfer.effectAllowed = 'move'; setSel(null) }}
        onClick={(e) => { e.stopPropagation(); if (!ghost) setSel(on ? null : s) }}
        title={ghost ? 'Ketu is always opposite Rahu' : `${m.name}: drag to a house`}
        className={`m-0.5 inline-flex cursor-grab select-none items-center gap-1 rounded-full border px-2 py-0.5 text-[11.5px] font-semibold active:cursor-grabbing ${ghost ? 'border-dashed border-white/15 opacity-50' : on ? 'border-white bg-white/20' : 'border-white/25 bg-black/40 hover:bg-white/10'}`} style={{ color: m.color }}>
        <span>{m.sym}</span>{m.short}
      </button>
    )
  }
  const drop = (e: React.DragEvent, h: number | 'tray') => {
    e.preventDefault(); setOver(null)
    const s = e.dataTransfer.getData('text/plain') as Slot
    if (!slots.includes(s)) return
    if (h === 'tray') unplace(s); else placeHouse(s, h)
  }
  const clickHouse = (h: number) => { if (sel) { placeHouse(sel, h); setSel(null) } }
  const ketuHouse = use.rahu ? ((planets.rahu.sign + 6 - lagna.sign + 12) % 12) + 1 : 0

  return (
    <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.03] p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-[13px] font-semibold text-white">Drag planets onto the chart</div>
          <div className="text-[11.5px] text-slate-400">Each box is a rashi (sign). Only planets on the chart are searched. Anything left in the tray is ignored, so you never have to guess what a text does not say. On a phone: tap a planet, then tap a house.</div>
        </div>
        <button type="button" className="btn" onClick={clear}>Clear all planets</button>
      </div>
      <div className="mb-2 flex flex-wrap items-center gap-2 text-[12px] text-slate-300">
        <span>Lagna (rising sign):</span>
        <select className="input !w-auto !py-1" value={lagna.sign} onChange={(e) => setPick('lagna', { sign: Number(e.target.value) })}>{RASHIS.map((r, i) => <option key={r.name} value={i}>{r.sym} {r.name} · {r.en}</option>)}</select>
        <span className="text-slate-500">{mode === 'any' ? 'Houses-only search: the sign is only used to draw the chart.' : 'Planets keep their house when you change it.'}</span>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-[minmax(0,520px)_minmax(0,1fr)]">
        <div className="relative mx-auto aspect-square w-full max-w-[520px]">
          <svg viewBox="0 0 500 500" className="absolute inset-0 h-full w-full" aria-hidden>
            {cells.map((c) => <g key={c.house}><text x={c.cx} y={c.cy - (style === 'north' ? 30 : 38)} textAnchor="middle" fontSize="12.5" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={RASHIS[c.sign].color} opacity="0.9">{RASHIS[c.sign].sym} {RASHIS[c.sign].name}{c.house === 1 ? ' (Lagna)' : ''}</text></g>)}
            {style === 'north' ? DIAMOND_CELLS.map((c) => <polygon key={c.num} points={c.poly} fill="none" stroke="#ffffff30" strokeWidth="1.2" />) : cells.map((c) => { const [col, row] = SOUTH_RASHI_POS[c.sign + 1]; return <rect key={c.house} x={16 + col * 117} y={16 + row * 117} width="117" height="117" fill="none" stroke="#ffffff30" strokeWidth="1.2" /> })}
          </svg>
          {cells.map((c) => {
            const here = placed.filter((s) => houseOf(s) === c.house)
            return (
              <div key={c.house} onDragOver={(e) => { e.preventDefault(); setOver(c.house) }} onDragLeave={() => setOver(null)} onDrop={(e) => drop(e, c.house)} onClick={() => clickHouse(c.house)}
                className={`absolute inset-0 ${over === c.house ? 'bg-amber-400/25' : sel ? 'hover:bg-amber-400/15' : ''}`} style={{ clipPath: c.clip, cursor: sel ? 'copy' : 'default' }}>
                <div className="absolute flex max-w-[30%] -translate-x-1/2 -translate-y-1/2 flex-wrap justify-center" style={{ left: pct(c.cx), top: pct(c.cy + 4) }}>
                  {here.map((s) => chip(s))}
                  {c.house === ketuHouse && chip('rahu', true)}
                </div>
              </div>
            )
          })}
        </div>
        <div onDragOver={(e) => { e.preventDefault(); setOver('tray') }} onDragLeave={() => setOver(null)} onDrop={(e) => drop(e, 'tray')} onClick={() => { if (sel && use[sel]) { unplace(sel); setSel(null) } }}
          className={`min-h-[110px] self-start rounded-xl border border-dashed p-3 ${over === 'tray' ? 'border-amber-300 bg-amber-400/10' : 'border-white/20'}`}>
          <div className="mb-1 text-[12px] font-semibold text-slate-200">Not used in the search</div>
          <div className="flex flex-wrap">{tray.length ? tray.map((s) => chip(s)) : <span className="text-[11.5px] text-slate-500">Every planet is on the chart.</span>}</div>
          <div className="mt-2 text-[11px] text-slate-500">Drop a planet here to take it off the chart. Ketu follows Rahu on its own. Nakshatra and pada are in “Fine-tune” below.</div>
        </div>
      </div>
    </div>
  )
}