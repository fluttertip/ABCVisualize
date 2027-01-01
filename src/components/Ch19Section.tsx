// src/components/Ch19Section.tsx
import { useMemo } from 'react'
import type { ChartData } from '../lib/chart'
import type { GrahaId } from '../lib/constants'
import { houseContext } from '../bphs/houseConditions'
import { judgeHouse } from '../bphs/calc/houseJudge'
import { yogaMatcher } from '../bphs/yogaConditions'
import { CH43_YOGAS } from '../bphs/rules/ch43Yogas'
import { CH19_LONG, CH19_SHORT } from '../bphs/rules/ch19'
import { HouseVerdict } from './Ch11Section'
import { HarshBox, HouseLines, h3, note } from './HouseLines'

export function Ch19Section({ natal, ratios, onOpenLongevity }: { natal: ChartData; ratios: Partial<Record<GrahaId, number>>; onOpenLongevity: () => void }) {
  const data = useMemo(() => {
    const ctx = houseContext(natal, ratios)
    return { long: ctx.match(CH19_LONG), short: ctx.match(CH19_SHORT), yogas: yogaMatcher(natal, ratios)(CH43_YOGAS).length }
  }, [natal, ratios])

  return (
    <div className="space-y-4">
      <p className={note}>BPHS ch.19: what the old book says about the eighth house. It cannot tell how long anyone will live, and no date is given. Long-life and short-life lines can both appear; the book says to weigh the planets' strength but not how. The chapter is incomplete in this copy (after v13).</p>
      <HouseVerdict j={judgeHouse(natal, 8, ratios)} />
      <div><h3 className={h3}>Long life (v1, 4-7)</h3><HouseLines rules={data.long} /></div>
      <HarshBox title="Short-life combinations (v2-3, 8-13)"><HouseLines rules={data.short} /></HarshBox>
      <div>
        <h3 className={h3}>Ch.43, the book's fuller method</h3>
        <p className={note}>Ch.43 yogas that also form in this chart: {data.yogas}. They are listed on the Longevity tab.</p>
        <button className="btn mt-1 !py-1 text-[11.5px]" onClick={onOpenLongevity}>Open the Longevity tab</button>
      </div>
    </div>
  )
}