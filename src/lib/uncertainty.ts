/**
 * How much to trust a computed sky, by distance from today. These are ROUGH RULES, not measurements:
 *  - Earth's spin: nobody knows exactly how fast it turned long ago (tides, ice, the core). The clock-time error is about
 *    7 minutes at 2,500 years and grows with the SQUARE of the distance: ~30 min at 5,000, ~2 h at 10,000, ~8 h at 20,000 years.
 *    It moves the Lagna fully (15° per hour) and the Moon (0.55° per hour), and almost nothing else.
 *  - Planet tables (VSOP87): good to about a degree within ~4,000 years, a few degrees by 10,000, unreliable beyond that.
 */
export type Tier = 'good' | 'fair' | 'rough' | 'unreliable'
export interface Trust { years: number; clockHours: number; moonDeg: number; planetDeg: string; tier: Tier; short: string; text: string }

const fmtH = (h: number) => (h < 1 ? `${Math.max(1, Math.round(h * 60))} min` : h < 48 ? `${h.toFixed(h < 10 ? 1 : 0)} h` : `${(h / 24).toFixed(1)} days`)

export function trust(jd: number): Trust {
  const years = Math.abs(jd - 2451545) / 365.25
  const clockHours = years < 300 ? 0.02 : (0.12 * (years / 2500) ** 2)       // 0.12 h = 7 min at 2,500 years
  const moonDeg = clockHours * 0.55
  const tier: Tier = years <= 3000 ? 'good' : years <= 6000 ? 'fair' : years <= 10000 ? 'rough' : 'unreliable'
  const planetDeg = years <= 4000 ? 'about 1°' : years <= 10000 ? 'a few degrees' : 'tens of degrees or more'
  const short = tier === 'unreliable' ? 'not reliable' : `clock ±${fmtH(clockHours)}`
  const text = tier === 'unreliable'
    ? `More than 10,000 years from today: planet positions may be wrong by ${planetDeg}, so this is a mathematical match, not a confirmed sky.`
    : `Clock time ±${fmtH(clockHours)} (Earth's spin is uncertain this far back): the Lagna can shift by about ±${Math.min(180, Math.round(clockHours * 15))}° and the Moon by about ±${moonDeg.toFixed(1)}°. Planets: ${planetDeg}.${clockHours > 1.5 ? ' The Lagna and the Moon cannot be trusted to their sign here.' : ''}`
  return { years, clockHours, moonDeg, planetDeg, tier, short, text }
}