/** Main lines first, the rest on request. Harsh lines stay in a closed box. */
import { useState } from 'react'
import { BOOKS, Finding, Merged, Source } from '../bphs/registry'
import { notesFor } from '../bphs/reading'
import { ExperimentalBox } from './ExperimentalBox'

const FIRST = 5
const cite = (s: Source) => `${s.book === 'bphs' ? 'BPHS' : BOOKS[s.book]} ch.${s.chapter} v${s.verses}`

function Line({ line, found }: { line: Merged; found: Finding[] }) {
  return (
    <li className="rounded-lg border border-white/10 bg-white/[0.03] p-2.5">
      <p className="text-[13px] text-slate-100">{line.effect}</p>
      <p className="mt-0.5 text-[11.5px] text-slate-500">{[...new Set(line.sources.map(cite))].join(' · ')}{line.from === 'moon' ? ' · counted from the Moon' : ''}</p>
      <details className="mt-0.5">
        <summary className="cursor-pointer text-[11.5px] text-slate-400">Why it matched</summary>
        {[...new Set(line.why)].map((w) => <p key={w} className="text-[12px] text-slate-400">{w}</p>)}
      </details>
      {notesFor(line, found).map((n) => <p key={n} className="text-[12px] text-amber-200">{n}</p>)}
    </li>
  )
}

export function ReadingLines({ lines, found, empty = 'No line in the added chapters matches.' }: { lines: Merged[]; found: Finding[]; empty?: string }) {
  const [all, setAll] = useState(false)
  const open = lines.filter((l) => !l.sensitive), hidden = lines.filter((l) => l.sensitive)
  const list = (ls: Merged[]) => <ul className="space-y-1.5">{ls.map((l) => <Line key={l.ids.join()} line={l} found={found} />)}</ul>
  return (
    <div>
      {!lines.length && <p className="text-[12.5px] text-slate-400">{empty}</p>}
      {list(all ? open : open.slice(0, FIRST))}
      {open.length > FIRST && <button type="button" className="btn mt-1.5 !py-1 text-[11.5px]" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show ${open.length - FIRST} more`}</button>}
      {hidden.length > 0 && <ExperimentalBox title={`harsh or life-span lines (${hidden.length})`}>{list(hidden)}</ExperimentalBox>}
    </div>
  )
}