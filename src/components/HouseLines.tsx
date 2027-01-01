// src/components/HouseLines.tsx
/** Screen parts shared by the house chapters (ch.17 onward). */
import type { ReactNode } from 'react'
import type { HouseRule } from '../bphs/houseConditions'

export const h3 = 'mb-1 text-[12px] font-semibold text-white'
export const note = 'text-[11.5px] leading-snug text-mute'

export function HouseLines({ rules, extra }: { rules: HouseRule[]; extra?: (r: HouseRule) => string }) {
  if (!rules.length) return <p className="text-[12.5px] text-slate-400">No line applies.</p>
  return <>{rules.map((r) => <p key={r.id} className="text-[12.5px] text-slate-300"><b className="text-white">{r.effect}</b>{extra?.(r)} <span className="text-slate-400">{r.formed} (v{r.verses})</span></p>)}</>
}

/** Closed until opened, with a warning first. */
export function HarshBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details>
      <summary className="cursor-pointer text-[12px] font-semibold text-white">{title}</summary>
      <p className={note}>These are old statements that can be upsetting. They are what the book says, not predictions about any real person.</p>
      {children}
    </details>
  )
}