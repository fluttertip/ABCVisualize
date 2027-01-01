// src/components/Ch17Section.tsx
import { useMemo } from 'react'
import type { ChartData } from '../lib/chart'
import type { GrahaId } from '../lib/constants'
import { houseContext } from '../bphs/houseConditions'
import { judgeHouse } from '../bphs/calc/houseJudge'
import { CH17_FACE, CH17_KIN_DISEASES, CH17_RELATIVES, CH17_SELF, CH17_SKIN, CH17_TIMING, CH17_ULCERS, CH17_YEARS, RelativeRule, diseasesIn, partOf } from '../bphs/rules/ch17'
import { SIGN_INFO } from '../bphs/rules/ch4'
import { HouseVerdict } from './Ch11Section'
import { HarshBox, HouseLines, h3, note } from './HouseLines'

export function Ch17Section({ natal, ratios, mandiSign }: { natal: ChartData; ratios: Partial<Record<GrahaId, number>>; mandiSign: number }) {
  const data = useMemo(() => {
    const ctx = houseContext(natal, ratios, 'lagna', { mandiSign })
    return {
      ulcers: ctx.match(CH17_ULCERS), self: ctx.match(CH17_SELF), face: ctx.match(CH17_FACE), disease: ctx.match(diseasesIn(1)),
      relatives: ctx.match(CH17_RELATIVES), kin: ctx.match(CH17_KIN_DISEASES), skin: ctx.match(CH17_SKIN),
      timing: ctx.match(CH17_TIMING), years: ctx.match(CH17_YEARS), idOf: ctx.idOf,
    }
  }, [natal, ratios, mandiSign])
  const limb = SIGN_INFO[(natal.lagnaIdx + 5) % 12].limb.toLowerCase()

  return (
    <div className="space-y-4">
      <p className={note}>BPHS ch.17: what the old book says about the sixth house. It cannot diagnose or predict illness. For any health concern, see a doctor. Lines can disagree; the book gives no way to choose.</p>
      <HouseVerdict j={judgeHouse(natal, 6, ratios)} />
      <div><h3 className={h3}>Ulcers and bruises (v2)</h3><HouseLines rules={data.ulcers} extra={() => ` Limb of the 6th sign (ch.4): ${limb}.`} /></div>
      <div><h3 className={h3}>Parts of the body (v3-5)</h3><HouseLines rules={data.self} /></div>
      <div><h3 className={h3}>Face (v6) and disease (v9-12)</h3><HouseLines rules={[...data.face, ...data.disease]} /></div>
      <div><h3 className={h3}>Trouble in certain years (v20-28)</h3><HouseLines rules={data.years} /></div>
      <HarshBox title="Long illness, and the ages the book names (v7-8, 13-19)">
        <HouseLines rules={[...data.skin, ...data.timing]} />
      </HarshBox>
      <HarshBox title="What the book says about relatives (v3-5, 9-12)">
        <HouseLines rules={data.relatives} extra={(r) => `: ${partOf(data.idOf((r as RelativeRule).who))}.`} />
        {data.kin.length > 0 && <HouseLines rules={data.kin} />}
      </HarshBox>
    </div>
  )
}