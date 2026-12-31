/** BPHS ch.3 data in our own words. Verse content only, unless marked. Choices are logged in docs/UNCLEAR.md. */
import type { GrahaId } from '../../lib/constants'

export interface PlanetInfo {
  governs?: string; rank: string; colour: string; deity?: string; sex?: string; element?: string; caste?: string
  guna?: string; nature: string; dhatu?: string; abode?: string; period: string; taste?: string; tree?: string
  cloth?: string; season?: string; group: 'Dhatu' | 'Moola' | 'Jeeva'
}

export const PLANET_INFO: Record<GrahaId, PlanetInfo> = {
  sun: { governs: 'The soul', rank: 'Royal', colour: 'Blood red', deity: 'Agni (fire)', sex: 'Male', caste: 'Royal', guna: 'Satwa',
    nature: 'Honey-coloured eyes, square body, clean habits, bilious, intelligent, little hair.',
    dhatu: 'Bones', abode: 'Temple', period: 'Ayana (about 6 months)', taste: 'Pungent', tree: 'Strong trees with stout trunks', cloth: 'Red silk', group: 'Moola' },
  moon: { governs: 'The mind', rank: 'Royal', colour: 'Tawny', deity: 'Varuna (water)', sex: 'Female', caste: 'Trading community', guna: 'Satwa',
    nature: 'Very windy and phlegmatic, learned, round body, pleasant looks, sweet speech, fickle, very passionate.',
    dhatu: 'Blood', abode: 'A watery place', period: 'Muhurta (48 minutes)', taste: 'Saline', tree: 'Trees with milky sap', cloth: 'White silk', season: 'Varsha', group: 'Dhatu' },
  mars: { governs: 'Strength', rank: 'Army chief', colour: 'Blood red', deity: 'Subrahmanya', sex: 'Male', element: 'Fire', guna: 'Tamas',
    nature: 'Blood-red eyes, fickle, liberal, bilious, quick to anger, thin waist and build.',
    dhatu: 'Marrow', abode: 'A place of fire', period: 'A day and night', taste: 'Bitter', tree: 'Bitter trees, such as lemon', cloth: 'Red', season: 'Greeshma', group: 'Dhatu' },
  mercury: { governs: 'Speech', rank: 'Prince', colour: 'Grass green', deity: 'Maha Vishnu', sex: 'Neuter', element: 'Earth', caste: 'Trading community', guna: 'Rajas',
    nature: 'Attractive body, speaks with many meanings, fond of jokes, all three humours mixed.',
    dhatu: 'Skin', abode: 'A sports ground', period: 'Ritu (about 2 months)', taste: 'Mixed', tree: 'Trees without fruit', cloth: 'Black silk', season: 'Sarad', group: 'Jeeva' },
  jupiter: { governs: 'Knowledge and happiness', rank: 'Minister', colour: 'Tawny', deity: 'Indra', sex: 'Male', element: 'Ether', caste: 'Brahmin', guna: 'Satwa',
    nature: 'Large body, tawny hair and eyes, phlegmatic, intelligent, learned in all the scriptures.',
    dhatu: 'Fat', abode: 'A treasure house', period: 'A month', taste: 'Sweet', tree: 'Fruit trees', cloth: 'Saffron', season: 'Hemanta', group: 'Jeeva' },
  venus: { governs: 'Potency', rank: 'Minister', colour: 'Variegated', deity: 'Sachi Devi', sex: 'Female', element: 'Water', caste: 'Brahmin', guna: 'Rajas',
    nature: 'Charming, splendid body, excellent disposition, lovely eyes, a poet, phlegmatic and windy, curly hair.',
    dhatu: 'Semen', abode: 'A bedroom', period: 'A fortnight', taste: 'Sour', tree: 'Flowering plants', cloth: 'Silk', group: 'Moola' },
  saturn: { governs: 'Grief', rank: 'Servant', colour: 'Dark', deity: 'Brahma', sex: 'Neuter', element: 'Air', caste: 'Sudra', guna: 'Tamas',
    nature: 'Lean and long body, tawny eyes, windy, big teeth, lazy, lame, coarse hair. The eldest planet (v48).',
    dhatu: 'Muscles', abode: 'Filthy ground', period: 'A year', taste: 'Astringent', tree: 'Useless trees', cloth: 'Multi-coloured', season: 'Sisira', group: 'Dhatu' },
  rahu: { rank: 'Not clear in the text', colour: 'Smoky, blue mix', nature: 'Lives in forests, frightening, windy, intelligent.',
    caste: 'Outcaste', period: '8 months', cloth: 'Multi-coloured', group: 'Dhatu' },
  ketu: { rank: 'Not clear in the text', colour: 'As Rahu', nature: 'Like Rahu.', caste: 'Mixed caste', period: '3 months', cloth: 'Rags', group: 'Jeeva' },
}

/** v35-38 */
export const STRENGTH_NOTES = [
  'Direction: Mercury and Jupiter in the east (1st house), Sun and Mars in the south (10th), Saturn in the west (7th), Moon and Venus in the north (4th).',
  'Day and night: Moon, Mars and Saturn are strong at night; Sun, Jupiter and Venus by day; Mercury at both.',
  'Month: malefics are strong in the dark half, benefics in the bright half.',
  'Year: malefics are strong in Dakshinayana, benefics in Uttarayana.',
  'The lords of the year, month, day and hour are stronger in that rising order.',
  'Natural strength, weakest first: Saturn, Mars, Mercury, Jupiter, Venus, Moon, Sun.',
]

/** v49-50: degrees of deepest exaltation inside the exaltation sign. Deepest fall is the same degree 7 signs away. */
export const EXALT_DEGREE: Partial<Record<GrahaId, number>> = { sun: 10, moon: 3, mars: 28, mercury: 15, jupiter: 5, venus: 27, saturn: 20 }
/** v51-54: [sign 0-11, from degree, to degree] */
export const MOOLATRIKONA: Partial<Record<GrahaId, [number, number, number]>> = {
  sun: [4, 0, 20], moon: [1, 3, 30], mars: [0, 0, 12], mercury: [5, 15, 20], jupiter: [8, 0, 10], venus: [6, 0, 15], saturn: [10, 0, 20],
}
/** v59-60: share of good effect. The bad share is taken as the rest (U-066). */
export const GOOD_SHARE: Record<string, number> = {
  Exalted: 1, Moolatrikona: 3 / 4, 'Own sign': 1 / 2, 'Friendly sign': 1 / 4, 'Neutral sign': 1 / 8, 'Enemy sign': 0, Debilitated: 0,
}
/** v71-74 */
export const PRANAPADA_GOOD_HOUSES = [2, 4, 5, 9, 10, 11]
