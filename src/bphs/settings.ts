/** Owner's decisions that change results. One place to switch them. See docs/UNCLEAR.md. */
export interface Settings {
  /** U-055. 'verse' = Ch.3 v11 (depends on the chart). 'fixed' = the older U-001 list (Moon and Mercury always benefic). */
  nature: 'verse' | 'fixed'
  /** U-063. 'degree' = Ch.3 v51-54 splits by degree (D1 and rashi-sign charts). 'sign' = whole-sign dignity. */
  dignity: 'degree' | 'sign'
  /**
   * U-092. With nature 'verse', should the Moon's own Paksha bala (Shadbala) still use the benefic formula?
   * true keeps that curve continuous at the full moon. It does not change the Moon's nature anywhere else.
   */
  moonPakshaAsBenefic: boolean
  /** U-101, Ch.7 v17-19. Which order the seven Sapta Varga figures are read in. */
  saptaOrder: 'signOrder' | 'translator'
}
export const SETTINGS: Settings = { nature: 'verse', dignity: 'degree', moonPakshaAsBenefic: true, saptaOrder: 'signOrder' }