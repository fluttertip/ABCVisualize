/** Hidden until the reader asks. Nothing inside is drawn before that. */
import { ReactNode, useState } from 'react'

export function ExperimentalBox({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="my-2 rounded-lg border border-dashed border-amber-400/40 p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12px] font-semibold text-white">Experimental · {title}</span>
        <button type="button" className="btn !py-1 text-[11.5px]" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Show'}</button>
      </div>
      <p className="mt-1 text-[11.5px] leading-snug text-mute">
        Worked out from the BPHS text only, and only from the chapters added so far. Later chapters may change or cancel these lines.
        Real life can differ. Some wording is very harsh; it is not a prediction about you or anyone.
      </p>
      {open && <div className="mt-2">{children}</div>}
    </div>
  )
}