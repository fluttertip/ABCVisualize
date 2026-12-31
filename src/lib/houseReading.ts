import { GRAHAS, GrahaId, GRAHA_ORDER, HOUSES, RASHIS } from './constants'
import { ChartData, aspectTargets } from './chart'
import { norm360 } from './math'
import { natureOf } from '../bphs/shared'

/**
 * Rule-based reading for one house. No AI: every sentence comes from a classical rule that fires on THIS chart's data.
 * It only says what the diagram cannot show: what the arrangement MEANS, how strong each planet really is, which yogas exist.
 */
export type Tone = 'good' | 'bad' | 'mixed' | 'info'
export interface Bullet { tone: Tone; head: string; text: string }
export interface Factor { label: string; score: number; text: string }
export interface PlanetState { id: GrahaId; role: string; tags: { label: string; tone: Tone }[]; lines: string[] }
export interface Yoga { name: string; tone: Tone; planets: GrahaId[]; houses: number[]; formed: string; meaning: string; weak?: string }
export interface HouseReading {
  verdict: { label: string; tone: Tone; score: number; blurb: string }
  factors: Factor[]
  findings: Bullet[]
  states: PlanetState[]
  yogasHere: Yoga[]
  yogasElse: Yoga[]
  needs: string[]
  lens: string[]
}

const KENDRA = [1, 4, 7, 10], DUS = [6, 8, 12], UPA = [3, 6, 10, 11]
/** signs-of-strength labels; 'Moolatrikona' appears with the degree setting (U-063) */
const DIGNIFIED = ['Exalted', 'Moolatrikona', 'Own sign']
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const ord = (n: number) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`
const nm = (id: GrahaId) => GRAHAS[id].name

const THEME: Record<number, string> = {
  1: 'self, body and temperament', 2: 'wealth, speech and family', 3: 'courage, effort and siblings', 4: 'home, mother and inner peace',
  5: 'creativity, children and merit', 6: 'work, health struggles and rivals', 7: 'marriage and partnerships', 8: 'sudden change, hidden matters and longevity',
  9: 'fortune, dharma and mentors', 10: 'career and public standing', 11: 'gains and networks', 12: 'losses, rest and foreign lands',
}

const EXALT_DEG: Partial<Record<GrahaId, number>> = { sun: 10, moon: 3, mars: 28, mercury: 15, jupiter: 5, venus: 27, saturn: 20 }
const RETRO_STILL: Partial<Record<GrahaId, number>> = { mars: 0.1, mercury: 0.25, jupiter: 0.03, venus: 0.2, saturn: 0.02 }

/** notable planet-in-house meanings (classical, short). Anything not listed falls back to a composed sentence. */
const PIH: Record<string, string> = {
  sun1: 'Strong sense of self and a natural leadership drive. Pride is the thing to manage.',
  sun3: 'Self-driven courage and a competitive push; effort is the engine, not luck.',
  sun4: 'Authority sits at home: a strong will in domestic life, but inner peace needs conscious care.',
  sun5: 'Proud, creative intelligence; leads through ideas. Children and speculation need steady handling.',
  sun6: 'Good for beating competition and dealing with institutions; watch digestion and vitality.',
  sun7: 'Self-focus enters partnerships: the partner needs an equal footing. Strong public presence.',
  sun8: 'Resilient and intense, drawn to research; vitality needs managing, recognition comes late.',
  sun9: 'Respect for dharma and the father figure, yet an independent belief system that can clash with mentors.',
  sun10: 'Directional strength (Dig bala): one of the strongest places for authority, recognition and visible career.',
  sun11: 'Gains through authority, status and large networks; strong ambition.',
  sun12: 'A quiet, inward ego: better away from the spotlight (institutions, foreign places, spiritual work). Recognition is late.',
  moon1: 'Emotionally open and changeable; the personality is shaped strongly by moods and surroundings.',
  moon4: 'Directional strength: deep emotional security, a strong bond with mother and home.',
  moon7: 'Needs emotional closeness in partnership; the partner is nurturing or public-facing.',
  moon8: 'Deep emotions and sharp intuition; anxiety and over-thinking need care.',
  moon10: 'Public-facing career whose fortunes rise and fall with the Moon; suits caring or public professions.',
  moon12: 'A rich inner life and vivid dreams; recharges in solitude or far from home.',
  mars1: 'Courageous, fast and athletic; anger and accidents are the risks.',
  mars3: 'A classic good placement: great courage, initiative and competitive drive.',
  mars4: 'Strong energy for property, but domestic peace gets disturbed easily.',
  mars6: 'Excellent: wins over rivals and illness through sheer energy.',
  mars7: 'Passionate and argumentative in partnership. This is the placement the "Mangal" check looks at (see Yogas).',
  mars8: 'Intense, risk-taking, strong in research; protect against injuries and rash decisions.',
  mars10: 'Directional strength: a decisive, driven career; success through action and effort.',
  mars11: 'Strong gains through effort and an ambitious circle of people.',
  mars12: 'Energy is spent in distant or hidden places; control anger and expenses.',
  mercury1: 'Quick, communicative, youthful; the mind leads the personality.',
  mercury4: 'An intellectual home and a learning-oriented early life.',
  mercury5: 'Sharp, analytical intelligence; very good for teaching and writing.',
  mercury10: 'Career in communication, trade or analysis; versatile and adaptable at work.',
  mercury11: 'Gains through communication, trading and clever networking.',
  jupiter1: 'Directional strength: wisdom, optimism and a protective luck over the whole chart. Over-confidence and weight are the cost.',
  jupiter2: 'Wealth through knowledge; wise, persuasive speech; a principled family.',
  jupiter5: 'Strong intelligence and past merit. As the natural significator of children alone here, classics say it can also thin or delay that result, so read its strength.',
  jupiter6: 'A benefic in a difficult house softens enemies and illness but loses some of its own ease.',
  jupiter7: 'A generous, wise partner; growth comes through partnerships.',
  jupiter8: 'Protective of longevity and drawn to deep study, though ease and money-luck are tested.',
  jupiter9: 'Excellent: dharma, fortune and the blessings of teachers all strong.',
  jupiter10: 'Authority through wisdom; teaching, advisory and ethical leadership roles.',
  jupiter11: 'Strong gains and a wide, helpful network.',
  jupiter12: 'Spiritual inclination, charity, foreign links and quiet hidden support.',
  venus1: 'Attractive, charming and pleasant; relationships and aesthetics shape the personality.',
  venus2: 'Sweet speech, material comfort and an artistic or well-off family.',
  venus4: 'Directional strength: comfort, vehicles, a beautiful home and harmony.',
  venus6: 'A benefic in a difficult house: relationships at work can be tricky; strength shows in service and healing.',
  venus7: 'Strong attraction and harmony; as the significator of marriage alone here, classics note complications can come with it.',
  venus8: 'Hidden pleasures, inheritance or sudden gains; relationships go through deep change.',
  venus11: 'Gains through arts, relationships and social charm.',
  venus12: 'A well-regarded placement: bed pleasures, luxury and comfort in foreign or secluded places.',
  saturn1: 'Serious and disciplined, mature early; vitality needs to be conserved.',
  saturn3: 'Perseverance and slow, steady courage; builds skills patiently.',
  saturn4: 'Heavy responsibilities around home and mother; inner peace is built slowly.',
  saturn5: 'A serious, analytical mind; children or romance may come late, so patience is needed.',
  saturn6: 'Very good: wins over rivals and obstacles through patience and routine.',
  saturn7: 'Directional strength: mature, committed partnerships, usually later or steadier; duty-based bonds.',
  saturn8: 'Supports longevity; slow transformation and chronic rather than sudden matters.',
  saturn10: 'Hard work turns into lasting authority later in life; very strong long-term career placement.',
  saturn11: 'Gains come steadily and late; stable, long-term networks.',
  saturn12: 'Disciplined renunciation; sleep and expenses need watching; links with foreign or secluded places.',
  rahu1: 'A magnetic, unconventional identity; a sense of constantly becoming someone new.',
  rahu3: 'Fearless, media-friendly, bold communication and risk-taking.',
  rahu4: 'Restless sense of home; a pull towards foreign or unusual settings.',
  rahu6: 'Powerful against rivals; unusual routes in service and health.',
  rahu7: 'Unconventional or foreign partnerships; intense attraction.',
  rahu10: 'Huge ambition and an unconventional career; hunger for fame.',
  rahu11: 'Big gains and an ambitious, wide network.',
  rahu12: 'Foreign lands, the subconscious, hidden desires and hidden expenses.',
  ketu1: 'A detached or unconventional sense of self; intuitive and inward.',
  ketu3: 'Fearless self-reliance; self-taught skills.',
  ketu4: 'Detached from home and comforts; restless roots.',
  ketu5: 'Past-life style intelligence; detachment around children and romance.',
  ketu6: 'Rival-proof and healing; solves problems quietly.',
  ketu7: 'Distance or detachment in partnership; a spiritual kind of connection.',
  ketu8: 'Occult interest, deep intuition and research.',
  ketu10: 'Detached about career; tends to switch or quit, and works best in a vocation not a ladder.',
  ketu12: 'Strong liberation tendency; detachment from expenses, deep intuition.',
}

/** one house-specific reading rule set (classical rules that actually decide this house) */
const LENS: Record<number, string[]> = {
  1: ['Read three things together: the 1st lord (the body), the Moon (the mind) and the Sun (the soul). The Lagna alone is incomplete.', 'The Lagna lord shows where life energy is directed; its house is the area you naturally lead with.', 'A strong 1st house with a weak Moon gives a robust body with a restless mind, and the reverse.'],
  2: ['Maraka house: the 2nd lord\'s dasha is when money, family and speech change, for better or worse.', 'Wealth is read from the 2nd (saved) and the 11th (earned) together; check how the two lords relate.', 'Speech comes from Mercury, family from Jupiter, food habits from the 2nd sign.'],
  3: ['Upachaya house: results grow with age and effort, not at birth.', 'Mars is the significator of courage here; check his condition for the "self-made" quality.', 'The 11th from the 3rd is the 2nd: gains through siblings or skills are linked to wealth.'],
  4: ['Moon\'s strength decides inner peace; the 4th lord and Moon together decide mother and home happiness.', 'Mars or Saturn here or aspecting disturbs peace; Venus and Jupiter bring comfort and vehicles.', 'The 4th is the base of the whole chart: if it is weak, success outside rarely feels settled.'],
  5: ['Check the 5th lord, Jupiter and the 5th from the Moon together for children and creativity.', 'The 5th is purva punya (past merit); a strong 5th lord is the engine behind raja yogas.', 'A benefic here helps intelligence; a lone malefic can make results come after delay.'],
  6: ['Upachaya + dusthana: malefics do well here; they defeat rivals, debts and illness.', 'A strong 6th lord is not "good luck", it is the ability to out-work problems.', 'The 6th lord\'s dasha is when debts, litigation and health issues surface or get solved.'],
  7: ['Venus (for men) and Jupiter (for women) are the marriage significators; weigh them with the 7th lord.', 'The 2nd house (family) is read along with the 7th for how stable the marriage becomes.', 'The 7th is also business partnership and open enemies, not only marriage.'],
  8: ['BPHS 24.92: the 8th lord in the 8th gives long life only if it is strong, medium life if weak.', 'Saturn is the significator of life span; his condition counts more than the sign here.', 'It also holds inheritance, insurance, research and anything hidden: results feel sudden.'],
  9: ['A strong 9th lord is the main source of luck; read it with Jupiter (grace) and the Sun (father).', 'The 9th from the 9th is the 5th: past merit and present dharma are linked.', 'Long journeys and higher study are the practical outcomes of this house.'],
  10: ['Read career from three seats: the 10th from the Lagna, from the Moon and from the Sun.', 'Saturn is the natural significator of work; the 10th lord shows the field, Saturn shows the effort.', 'A planet in the 10th is the loudest voice in how the world sees you.'],
  11: ['Upachaya: gains grow with time; the 11th is the best house for malefics.', 'Income is judged with the 2nd and the 11th lords together, plus Jupiter.', 'Elder siblings, friends and communities are all part of the 11th\'s promise.'],
  12: ['Expenses, sleep, foreign lands and liberation all live here. Spending is not always loss.', 'Venus in the 12th is classically good for comforts; Ketu here for liberation.', 'The 12th lord\'s dasha is when you move away, spend heavily or turn inward.'],
}

const PLANET_ROLE_NEEDS: Record<GrahaId, string> = {
  sun: 'authority and confidence', moon: 'emotional steadiness', mars: 'energy and drive', mercury: 'clarity and skill', jupiter: 'guidance and optimism',
  venus: 'comfort and harmony', saturn: 'patience and structure', rahu: 'direction for ambition', ketu: 'detachment and focus',
}

const sameSign = (c: ChartData, a: GrahaId, b: GrahaId) => c.placements[a].rashiIdx === c.placements[b].rashiIdx

export function findYogas(chart: ChartData): Yoga[] {
  const P = chart.placements, lagna = chart.lagnaIdx
  const lordOf = (n: number) => RASHIS[(lagna + n - 1) % 12].lord
  const ruled = (id: GrahaId) => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((n) => lordOf(n) === id)
  const hs = (...ids: GrahaId[]) => [...new Set(ids.map((i) => P[i].house))]
  const aspects = (a: GrahaId, b: GrahaId) => aspectTargets(a, P[a].house).some((x) => x.toHouse === P[b].house)
  const moonR = P.moon.rashiIdx
  const fromMoon = (id: GrahaId) => (P[id].rashiIdx - moonR + 12) % 12
  const out: Yoga[] = []
  const state = (ids: GrahaId[]) => {
    const bad: string[] = []
    ids.forEach((id) => { if (id === 'rahu' || id === 'ketu') return; if (P[id].dignity.label === 'Debilitated' && !bhanga(id)) bad.push(`${nm(id)} is debilitated`); if (P[id].combust && id !== 'sun') bad.push(`${nm(id)} is combust`) })
    return bad.length ? `Weakened: ${bad.join(', ')}.` : undefined
  }
  const bhanga = (id: GrahaId): boolean => {
    if (id === 'rahu' || id === 'ketu') return false
    const ri = P[id].rashiIdx
    const disp = RASHIS[ri].lord
    const exl = GRAHA_ORDER.find((g) => GRAHAS[g].exalted === ri && g !== id && g !== 'rahu' && g !== 'ketu')
    const kendraL = (x: GrahaId) => KENDRA.includes(P[x].house) || [0, 3, 6, 9].includes((P[x].rashiIdx - moonR + 12) % 12)
    return kendraL(disp) || (!!exl && kendraL(exl))
  }
  const push = (y: Omit<Yoga, 'weak'>) => out.push({ ...y, weak: state(y.planets) })
  const linked = (a: GrahaId, b: GrahaId) => P[a].house === P[b].house || (RASHIS[P[a].rashiIdx].lord === b && RASHIS[P[b].rashiIdx].lord === a) || (aspects(a, b) && aspects(b, a))
  const how = (a: GrahaId, b: GrahaId) => P[a].house === P[b].house ? 'sit together' : (RASHIS[P[a].rashiIdx].lord === b && RASHIS[P[b].rashiIdx].lord === a) ? 'exchange signs' : 'face each other'

  // Gaja Kesari
  if ([0, 3, 6, 9].includes((P.jupiter.rashiIdx - moonR + 12) % 12)) push({ name: 'Gaja Kesari', tone: 'good', planets: ['moon', 'jupiter'], houses: hs('moon', 'jupiter'), formed: `Jupiter is in a kendra (1st/4th/7th/10th) from the Moon: Moon in H${P.moon.house}, Jupiter in H${P.jupiter.house}.`, meaning: 'Wisdom, good reputation and a protective streak: the mind (Moon) is guided by Jupiter. Known for helping a person recover from setbacks.' })
  // Budhaditya
  if (sameSign(chart, 'sun', 'mercury')) push({ name: 'Budhaditya', tone: 'good', planets: ['sun', 'mercury'], houses: hs('sun', 'mercury'), formed: `Sun and Mercury share ${RASHIS[P.sun.rashiIdx].en} (H${P.sun.house}).`, meaning: 'Sharp intellect, good with words, numbers and analysis; a reputation for intelligence. Works best when Mercury is not too close to the Sun.' })
  // Chandra-Mangala
  if (sameSign(chart, 'moon', 'mars')) push({ name: 'Chandra-Mangala', tone: 'mixed', planets: ['moon', 'mars'], houses: hs('moon', 'mars'), formed: `Moon and Mars share ${RASHIS[moonR].en} (H${P.moon.house}).`, meaning: 'Drive for wealth and initiative, with an emotional and sometimes impulsive streak. Strong earning instinct; temper is the cost.' })
  // Pancha Mahapurusha
  const MP: [GrahaId, string, string][] = [['mars', 'Ruchaka', 'Bold, commanding, a natural fighter or leader'], ['mercury', 'Bhadra', 'Intelligent, articulate and skilled in business or learning'], ['jupiter', 'Hamsa', 'Wise, respected and ethical; a guide or teacher'], ['venus', 'Malavya', 'Refined, comfortable and artistic, with a good married or social life'], ['saturn', 'Shasha', 'Disciplined, authoritative and persistent; rises through work and organisation']]
  MP.forEach(([id, name, text]) => { const d = P[id].dignity.label; if (DIGNIFIED.includes(d) && KENDRA.includes(P[id].house)) push({ name: `${name} (Mahapurusha)`, tone: 'good', planets: [id], houses: hs(id), formed: `${nm(id)} is in ${d.toLowerCase()} in a kendra (H${P[id].house}).`, meaning: `${text}. One of the five great-person yogas.` }) })
  // Yogakaraka
  GRAHA_ORDER.slice(0, 7).forEach((id) => { const r = ruled(id); if (r.some((x) => [4, 7, 10].includes(x)) && r.some((x) => [5, 9].includes(x))) push({ name: 'Yogakaraka', tone: 'good', planets: [id], houses: [...new Set([...r, P[id].house])], formed: `${nm(id)} rules both a kendra and a trikona (H${r.join(' & H')}) for this Lagna.`, meaning: `${nm(id)} is the single most beneficial planet for you: it gives raja-yoga-quality results in its dasha when it is well placed.` }) })
  // Raja yoga: kendra lord + trikona lord
  const rajaSeen = new Set<string>()
  ;[4, 7, 10].forEach((k) => [5, 9].forEach((t) => {
    const a = lordOf(k), b = lordOf(t)
    if (a === b) return
    const key = [a, b].sort().join('-')
    if (rajaSeen.has(key) || !linked(a, b)) return
    rajaSeen.add(key)
    push({ name: 'Raja Yoga', tone: 'good', planets: [a, b], houses: [...new Set([k, t, P[a].house, P[b].house])], formed: `${nm(a)} (H${k} lord) and ${nm(b)} (H${t} lord) ${how(a, b)}.`, meaning: 'Kendra (action) and trikona (fortune) lords linked: status, authority and success that are built on merit. Shows up mainly in their dashas.' })
  }))
  // Dhana yoga
  const dhSeen = new Set<string>(); let dh = 0
  ;([[2, 11], [5, 9], [2, 5], [9, 11], [1, 2], [1, 11]] as [number, number][]).forEach(([x, y]) => {
    const a = lordOf(x), b = lordOf(y)
    if (a === b || dh >= 3) return
    const key = [a, b].sort().join('-')
    if (dhSeen.has(key) || rajaSeen.has(key) || !linked(a, b)) return
    dhSeen.add(key); dh++
    push({ name: 'Dhana Yoga', tone: 'good', planets: [a, b], houses: [...new Set([x, y, P[a].house, P[b].house])], formed: `${nm(a)} (H${x} lord) and ${nm(b)} (H${y} lord) ${how(a, b)}.`, meaning: 'Links the houses of income and fortune: a good indicator for accumulating wealth, especially in their dashas.' })
  })
  // Viparita Raja
  ;([[6, 'Harsha'], [8, 'Sarala'], [12, 'Vimala']] as [number, string][]).forEach(([d, name]) => { const l = lordOf(d); if (DUS.includes(P[l].house)) push({ name: `${name} (Viparita Raja)`, tone: 'good', planets: [l], houses: [d, P[l].house], formed: `${nm(l)}, lord of H${d}, sits in H${P[l].house}, another difficult house.`, meaning: 'A difficult-house lord inside a difficult house: the trouble of that house tends to cancel itself and can turn into an unexpected rise.' }) })
  // Neecha bhanga
  GRAHA_ORDER.slice(0, 7).forEach((id) => { if (P[id].dignity.label === 'Debilitated' && bhanga(id)) push({ name: 'Neecha Bhanga', tone: 'good', planets: [id], houses: hs(id), formed: `${nm(id)} is debilitated in ${RASHIS[P[id].rashiIdx].en}, but the lord of that sign (or of its exaltation) stands in a kendra from the Lagna or the Moon.`, meaning: 'The weakness is cancelled: the planet starts low and often rises later in life, sometimes to a higher point than usual.' }) })
  // Parivartana
  for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) {
    const a = GRAHA_ORDER[i], b = GRAHA_ORDER[j]
    if (RASHIS[P[a].rashiIdx].lord === b && RASHIS[P[b].rashiIdx].lord === a) {
      const ha = P[a].house, hb = P[b].house
      const kind = [ha, hb].some((x) => DUS.includes(x)) ? 'Dainya' : [ha, hb].includes(3) ? 'Khala' : 'Maha'
      push({ name: `${kind} Parivartana`, tone: kind === 'Maha' ? 'good' : kind === 'Dainya' ? 'mixed' : 'mixed', planets: [a, b], houses: [ha, hb], formed: `${nm(a)} sits in H${ha} (${nm(b)}'s sign) and ${nm(b)} sits in H${hb} (${nm(a)}'s sign).`, meaning: kind === 'Maha' ? 'Sign exchange between good houses: each planet powers the other\'s house; the two houses become one story.' : kind === 'Dainya' ? 'Exchange involving a difficult house: the two areas are tied together and the difficulty of one spills into the other; results come through struggle.' : 'Exchange involving the 3rd house: results come through effort, initiative and risk-taking.' })
    }
  }
  // Moon-based: Kemadruma / Sunapha / Anapha / Durudhara
  const around = (offset: number) => GRAHA_ORDER.filter((g) => !['sun', 'moon', 'rahu', 'ketu'].includes(g) && fromMoon(g) === offset)
  const second = around(1), twelfth = around(11)
  const withMoon = GRAHA_ORDER.filter((g) => !['sun', 'moon', 'rahu', 'ketu'].includes(g) && fromMoon(g) === 0)
  const kendraFromMoon = GRAHA_ORDER.filter((g) => !['sun', 'moon', 'rahu', 'ketu'].includes(g) && [3, 6, 9].includes(fromMoon(g)))
  if (!second.length && !twelfth.length && !withMoon.length) {
    if (!kendraFromMoon.length && !KENDRA.includes(P.moon.house)) push({ name: 'Kemadruma', tone: 'bad', planets: ['moon'], houses: hs('moon'), formed: 'No planet on either side of the Moon, none with it, and no cancelling planet in a kendra from the Moon or the Lagna.', meaning: 'The mind can feel unsupported or lonely; results come from self-reliance. Classically weakened by many cancellations, so read the whole chart.' })
  } else if (second.length && twelfth.length) push({ name: 'Durudhara', tone: 'good', planets: ['moon', ...second, ...twelfth], houses: hs('moon', ...second, ...twelfth), formed: `${second.map(nm).join(', ')} in the 2nd from the Moon and ${twelfth.map(nm).join(', ')} in the 12th.`, meaning: 'The Moon is supported on both sides: wealth, comfort, generosity and a good support system.' })
  else if (second.length) push({ name: 'Sunapha', tone: 'good', planets: ['moon', ...second], houses: hs('moon', ...second), formed: `${second.map(nm).join(', ')} stands in the 2nd from the Moon.`, meaning: 'Self-earned wealth and a capable mind; a good reputation built by own effort.' })
  else if (twelfth.length) push({ name: 'Anapha', tone: 'good', planets: ['moon', ...twelfth], houses: hs('moon', ...twelfth), formed: `${twelfth.map(nm).join(', ')} stands in the 12th from the Moon.`, meaning: 'Good health, a pleasant manner and comforts; respected and generally well-liked.' })
  // Shakata
  if ([5, 7, 11].includes((moonR - P.jupiter.rashiIdx + 12) % 12) && !KENDRA.includes(P.moon.house)) push({ name: 'Shakata', tone: 'bad', planets: ['moon', 'jupiter'], houses: hs('moon', 'jupiter'), formed: 'The Moon is in the 6th, 8th or 12th from Jupiter, and not in a kendra from the Lagna.', meaning: 'Fortune rises and falls in cycles (like a wheel); recovery is part of the pattern. Counted as cancelled when the Moon is in a kendra.' })
  // Saraswati
  const goodH = (id: GrahaId) => [1, 2, 4, 5, 7, 9, 10].includes(P[id].house)
  if (goodH('jupiter') && goodH('venus') && goodH('mercury') && [...DIGNIFIED, 'Friendly sign'].includes(P.jupiter.dignity.label)) push({ name: 'Saraswati', tone: 'good', planets: ['jupiter', 'venus', 'mercury'], houses: hs('jupiter', 'venus', 'mercury'), formed: 'Jupiter, Venus and Mercury all occupy kendra, trikona or the 2nd house, with Jupiter well placed.', meaning: 'Learning, arts, eloquence and creativity; a person respected for skill and knowledge.' })
  // Lakshmi
  const l9 = lordOf(9), l1 = lordOf(1)
  if (DIGNIFIED.includes(P[l9].dignity.label) && (KENDRA.includes(P[l9].house) || [5, 9].includes(P[l9].house)) && !['Debilitated', 'Enemy sign'].includes(P[l1].dignity.label)) push({ name: 'Lakshmi', tone: 'good', planets: [l9, l1], houses: [9, P[l9].house, 1, P[l1].house], formed: `The 9th lord ${nm(l9)} is ${P[l9].dignity.label.toLowerCase()} in H${P[l9].house} and the Lagna lord ${nm(l1)} is not weak.`, meaning: 'Prosperity with good character: wealth, comfort and respect that come with luck and merit.' })
  // Amala
  const tenth = GRAHA_ORDER.filter((g) => P[g].house === 10)
  if (tenth.length && tenth.every((g) => natureOf(chart, g) === 'benefic')) push({ name: 'Amala', tone: 'good', planets: tenth, houses: [10], formed: `Only benefic planets (${tenth.map(nm).join(', ')}) occupy the 10th house.`, meaning: 'A spotless reputation: a career known for integrity and a lasting good name.' })
  // Guru Chandal
  if (P.jupiter.house === P.rahu.house) push({ name: 'Guru Chandal', tone: 'bad', planets: ['jupiter', 'rahu'], houses: hs('jupiter', 'rahu'), formed: `Jupiter and Rahu share H${P.jupiter.house}.`, meaning: 'Conventional wisdom clashes with unconventional ambition: questions beliefs and teachers, can give unorthodox success but needs a firm moral compass.' })
  // Grahan
  ;(['sun', 'moon'] as GrahaId[]).forEach((lum) => (['rahu', 'ketu'] as GrahaId[]).forEach((n) => { if (sameSign(chart, lum, n)) push({ name: `Grahan (${nm(lum)}+${nm(n)})`, tone: 'bad', planets: [lum, n], houses: hs(lum, n), formed: `${nm(lum)} and ${nm(n)} share ${RASHIS[P[lum].rashiIdx].en}.`, meaning: lum === 'sun' ? 'The Sun\'s themes (self-worth, father, authority) are clouded by shadow planets: an identity that has to be built consciously.' : 'The Moon\'s themes (mind, mother, peace) are clouded: strong intuition, but anxiety and emotional swings need care.' }) }))
  // Vish and Angarak
  if (sameSign(chart, 'saturn', 'moon')) push({ name: 'Vish', tone: 'bad', planets: ['saturn', 'moon'], houses: hs('saturn', 'moon'), formed: `Saturn and the Moon share ${RASHIS[moonR].en}.`, meaning: 'A heavy, serious mind that worries easily; resilience and depth grow with age.' })
  if (sameSign(chart, 'mars', 'rahu')) push({ name: 'Angarak', tone: 'bad', planets: ['mars', 'rahu'], houses: hs('mars', 'rahu'), formed: `Mars and Rahu share H${P.mars.house}.`, meaning: 'Intense, impulsive energy: great drive but anger, risk and accidents need conscious control.' })
  // Mars placement check
  if ([1, 2, 4, 7, 8, 12].includes(P.mars.house)) {
    const soft = DIGNIFIED.includes(P.mars.dignity.label) || aspects('jupiter', 'mars') || sameSign(chart, 'mars', 'jupiter')
    push({ name: soft ? 'Mars placement (softened)' : 'Mars placement (Mangal)', tone: soft ? 'mixed' : 'bad', planets: ['mars'], houses: hs('mars'), formed: `Mars is in H${P.mars.house} from the Lagna.${soft ? ' It is in its own/exalted sign, or Jupiter\'s influence softens it.' : ''}`, meaning: 'Many traditions check this for partnership friction: Mars brings heat, urgency and strong will into close relationships. Schools differ on what cancels it, and a partner with similar energy is the usual balance. Not a verdict on marriage.' })
  }
  // Kala Sarpa
  const seven = GRAHA_ORDER.slice(0, 7)
  const inArc = (a: number, b: number, x: number) => norm360(x - a) <= norm360(b - a)
  if (seven.every((g) => inArc(P.rahu.lon, P.ketu.lon, P[g].lon)) || seven.every((g) => inArc(P.ketu.lon, P.rahu.lon, P[g].lon))) push({ name: 'Kala Sarpa', tone: 'mixed', planets: ['rahu', 'ketu'], houses: [P.rahu.house, P.ketu.house], formed: `All seven planets lie on one side of the Rahu-Ketu axis (H${P.rahu.house}/H${P.ketu.house}).`, meaning: 'A life that feels driven by one karmic theme; strong ups and downs, often a late-blooming rise. Many charts with this are successful, it describes intensity.' })
  return out
}

interface StateOut { tags: { label: string; tone: Tone }[]; lines: string[]; weak: boolean; strong: boolean }
function stateOf(chart: ChartData, id: GrahaId): StateOut {
  const p = chart.placements[id], g = GRAHAS[id], tags: StateOut['tags'] = [], lines: string[] = []
  let weak = false, strong = false
  const isNode = id === 'rahu' || id === 'ketu'
  const d = p.dignity.label
  const deep = EXALT_DEG[id]
  if (d === 'Exalted' || d === 'Debilitated') {
    const dist = deep != null ? Math.abs(p.degInSign - deep) : 15
    const band = dist <= 3 ? 'peak' : dist <= 12 ? 'solid' : 'edge'
    if (d === 'Exalted') {
      strong = true
      tags.push({ label: band === 'peak' ? 'Exalted · peak' : band === 'solid' ? 'Exalted' : 'Exalted · edge', tone: 'good' })
      lines.push(band === 'peak' ? `Exalted and within ${dist.toFixed(0)}° of its exact peak point: its themes (${g.meaning.replace(/\.$/, '').toLowerCase()}) work at full power.` : band === 'solid' ? `Exalted: its themes (${g.meaning.replace(/\.$/, '').toLowerCase()}) are expressed strongly and with ease.` : 'Exalted by sign but far from the peak degree: good, but a lighter version of full exaltation.')
    } else {
      tags.push({ label: band === 'peak' ? 'Debilitated · deep' : band === 'solid' ? 'Debilitated' : 'Debilitated · edge', tone: 'bad' })
      lines.push(band === 'peak' ? `Debilitated and within ${dist.toFixed(0)}° of its lowest point: its themes (${g.meaning.replace(/\.$/, '').toLowerCase()}) are the hardest to express here.` : band === 'solid' ? `Debilitated: its themes (${g.meaning.replace(/\.$/, '').toLowerCase()}) are under strain and need support.` : 'Debilitated by sign but near the edge: the weakness is mild.')
    }
  } else if (d === 'Moolatrikona') { strong = true; tags.push({ label: 'Moolatrikona', tone: 'good' }); lines.push('In its moolatrikona portion (BPHS 3.51-54): strong and dependable, rated above an ordinary own-sign place.') }
  else if (d === 'Own sign') { strong = true; tags.push({ label: 'Own sign', tone: 'good' }); lines.push('At home in its own sign: steady, dependable results; it can deliver its themes on its own terms.') }
  else if (d === 'Friendly sign') { tags.push({ label: 'Friendly sign', tone: 'good' }); lines.push('In a friend\'s sign: supported, works without much friction.') }
  else if (d === 'Enemy sign') { weak = true; tags.push({ label: 'Enemy sign', tone: 'bad' }); lines.push('In an enemy\'s sign: works with friction; results come after some resistance.') }
  if (d === 'Debilitated' && !isNode) {
    const ri = p.rashiIdx, disp = RASHIS[ri].lord
    const moonR = chart.placements.moon.rashiIdx
    const exl = GRAHA_ORDER.find((x) => GRAHAS[x].exalted === ri && x !== id && x !== 'rahu' && x !== 'ketu')
    const kend = (x: GrahaId) => KENDRA.includes(chart.placements[x].house) || [0, 3, 6, 9].includes((chart.placements[x].rashiIdx - moonR + 12) % 12)
    if (kend(disp) || (exl && kend(exl))) { tags.push({ label: 'Neecha bhanga', tone: 'good' }); lines.push('The weakness is cancelled (neecha bhanga): the sign lord or exaltation lord is in a kendra, so the planet can recover and even rise later.') } else weak = true
  }
  if (p.combust && !isNode) {
    const sun = chart.placements.sun.lon, dist = Math.min(norm360(p.lon - sun), norm360(sun - p.lon)), orb = g.combustOrb, ratio = orb ? dist / orb : 1
    const lvl = ratio < 0.33 ? 'deeply' : ratio < 0.66 ? 'moderately' : 'lightly'
    if (ratio < 0.66) weak = true
    tags.push({ label: `Combust · ${lvl}`, tone: ratio < 0.66 ? 'bad' : 'mixed' })
    lines.push(`${cap(lvl)} combust (${dist.toFixed(1)}° from the Sun, orb ${orb}°): its own voice is overshadowed by the Sun's, so results are real but appear through ego or authority${ratio < 0.33 ? '. At this closeness the effect is at its strongest' : ratio >= 0.66 ? '. This close to the edge of the orb the effect is mild' : ''}.`)
  }
  if (p.retro) {
    const still = RETRO_STILL[id] != null && Math.abs(p.speed) < (RETRO_STILL[id] as number)
    tags.push({ label: still ? 'Retrograde · near stationary' : 'Retrograde', tone: 'mixed' })
    lines.push(still ? 'Retrograde and almost stationary: classically at its most intense. Themes are powerful but turn inward, revisited and slower to show.' : 'Retrograde: gains effort-strength, but its results come inwardly, with revisiting, delay or an unusual route.')
  }
  if (p.degInSign < 1 || p.degInSign > 29) { tags.push({ label: 'Sign junction', tone: 'mixed' }); lines.push(`At ${p.degInSign.toFixed(1)}° it sits right at a sign boundary: results feel unsettled and mix the two signs.`) }
  if (!tags.length) lines.push('A plain, ordinary placement: neither strengthened nor weakened by dignity, combustion or retrogression.')
  return { tags, lines, weak, strong }
}

export function readHouse(chart: ChartData, h: number): HouseReading {
  const P = chart.placements, lagna = chart.lagnaIdx
  const sign = RASHIS[(lagna + h - 1) % 12], lordId = sign.lord, L = P[lordId]
  const dest = L.house, inside = chart.byHouse[h]
  const dus = DUS.includes(h)
  const theme = THEME[h]
  const benefic = (id: GrahaId) => natureOf(chart, id) === 'benefic'   // one shared definition (U-037, U-055)
  const aspectsHouse = (g: GrahaId, x: number) => aspectTargets(g, P[g].house).some((a) => a.toHouse === x && P[g].house !== x)
  const factors: Factor[] = [], findings: Bullet[] = [], needs: string[] = []
  const ls = stateOf(chart, lordId)

  /* ---------- 1. house lord ---------- */
  const ruledOther = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((n) => n !== h && RASHIS[(lagna + n - 1) % 12].lord === lordId)
  let lordTxt: string, lordTone: Tone
  if (dest === h) { lordTxt = `The lord stays in its own house, so ${theme} are self-contained: the house is looked after by its own owner and does not depend on outside planets.`; lordTone = 'good' }
  else if (dus && DUS.includes(dest)) { lordTxt = `The lord of a difficult house sits in another difficult house (${ord(dest)}): a classical "reversal" setup where the problems of ${theme} are said by some traditions to cancel themselves (BPHS ch.24 gives hard results for several such placements) and can even turn into an advantage.`; lordTone = 'good' }
  else {
    const base = `${cap(theme)} get routed through ${THEME[dest]}.`
    const by: Record<number, string> = {
      1: 'The house feeds your own identity directly: you personally carry this matter.', 2: 'This area converts into resources, speech and family backing.', 3: 'Results come from your own initiative and persistence, not from being handed over.',
      4: 'This area is felt at home and in the heart: it affects your sense of peace.', 5: 'Supported by merit and intelligence: results come with relative ease.', 6: 'Results are earned by working through problems, service or competition. Expect friction before reward.',
      7: 'Other people matter here: progress depends on partners, clients or public dealings.', 8: 'Results come through sudden turns, secrecy or transformation; stable, steady progress is harder.',
      9: 'Backed by luck and guidance: mentors, dharma and fortune help this area.', 10: 'Action-oriented and visible: this area shows up in your work and reputation.', 11: 'This area tends to turn into gains, fulfilment and support from networks.', 12: 'Energy flows outward: expense, distance, retreat or a foreign or spiritual direction.',
    }
    lordTxt = `${base} ${by[dest]}`
    lordTone = [1, 5, 9, 11, 2].includes(dest) ? 'good' : [4, 7, 10].includes(dest) ? 'good' : dest === 3 ? 'mixed' : dus ? 'mixed' : 'bad'
    if (DUS.includes(dest) && !dus) lordTone = 'bad'
  }
  if (ruledOther.length) lordTxt += ` ${nm(lordId)} also rules the ${ruledOther.map(ord).join(' and ')} house, so ${THEME[ruledOther[0]]} are mixed into this story.`
  const withLord = GRAHA_ORDER.filter((g) => g !== lordId && P[g].house === dest)
  if (withLord.length && dest !== h) { const b = withLord.filter(benefic), m = withLord.filter((g) => !benefic(g)); lordTxt += ` It keeps company with ${withLord.map(nm).join(', ')}${b.length && !m.length ? ' (supportive company)' : m.length && !b.length ? ' (pressuring company)' : ' (mixed company)'}.` }
  findings.push({ tone: lordTone, head: `Lord ${nm(lordId)} in the ${ord(dest)} house`, text: lordTxt })

  // factor: lord dignity & condition
  let sc = ls.strong ? 2 : ls.weak ? -2 : 0
  if (L.dignity.label === 'Friendly sign') sc = 1
  if (ls.tags.some((t) => t.label === 'Neecha bhanga')) sc = 0
  factors.push({ label: 'Lord\'s condition', score: sc, text: ls.lines[0] })
  // factor: lord placement
  const lp = dest === h ? 1 : dus ? (DUS.includes(dest) ? 1 : [1, 4, 5, 7, 9, 10, 2, 11].includes(dest) ? 1 : 0) : DUS.includes(dest) ? -1 : dest === 3 ? 0 : 1
  factors.push({ label: 'Lord\'s placement', score: lp, text: dest === h ? 'In its own house.' : DUS.includes(dest) ? (dus ? 'Difficult house lord in a difficult house (reversal).' : `Lord of a good house is in the ${ord(dest)}, a difficult house.`) : `In the ${ord(dest)} house${[1, 4, 5, 7, 9, 10].includes(dest) ? ', a supportive kendra or trikona.' : dest === 3 ? ', an effort house.' : '.'}`})

  /* ---------- 2. planets inside ---------- */
  const karakaId = (HOUSES[h - 1].karaka.toLowerCase().split(/[^a-z]/)[0]) as GrahaId
  let occ = 0
  inside.forEach((id) => {
    const mal = !benefic(id)
    let t = PIH[`${id}${h}`] ?? `${nm(id)} brings ${GRAHAS[id].meaning.replace(/\.$/, '').toLowerCase()} into ${theme}.`
    let tone: Tone = 'info'
    if (mal && UPA.includes(h)) { occ += 1; tone = 'good'; t += ' A natural malefic in an upachaya house (3rd, 6th, 10th, 11th) is classically a good thing: it does better as time passes.' }
    else if (mal && dus) { occ += 1; tone = 'mixed'; t += ' A malefic in a difficult house tends to reduce that house\'s troubles.' }
    else if (mal) { occ -= 1; tone = 'mixed' }
    else if (dus) { occ -= 1; tone = 'mixed' }
    else { occ += 1; tone = 'good' }
    if (id === karakaId) t += ' It is the natural significator of this house sitting in it: the theme is strongly present, but classics warn it can also thin the result, so check its strength.'
    findings.push({ tone, head: `${GRAHAS[id].sym} ${nm(id)} inside`, text: t })
  })
  occ = Math.max(-2, Math.min(2, occ))
  if (!inside.length) {
    findings.push({ tone: 'info', head: 'Empty house', text: `No planet sits here, which is normal and not a weakness: the house is judged by its lord (${nm(lordId)}), by who looks at it, and by the sign (${sign.en}).` })
  } else factors.push({ label: 'Planets inside', score: occ, text: `${inside.map(nm).join(', ')}: ${occ > 0 ? 'helpful in this house' : occ < 0 ? 'press on this house' : 'mixed effect'}.` })

  /* ---------- 3. net aspects ---------- */
  const aspecting = GRAHA_ORDER.filter((g) => aspectsHouse(g, h))
  const ben = aspecting.filter(benefic), mal = aspecting.filter((g) => !benefic(g))
  const aspScore = Math.max(-2, Math.min(2, (dus ? 0 : ben.length) - (dus ? 0 : mal.length) + (dus ? mal.length - ben.length : 0)))
  if (aspecting.length) {
    const txt = ben.length && !mal.length ? `Only supportive planets (${ben.map(nm).join(', ')}) look at this house: help arrives from outside the house.` : mal.length && !ben.length ? `Only harder planets (${mal.map(nm).join(', ')}) look at this house: ${dus ? 'good for taming its problems.' : 'pressure, discipline and tests are in the picture.'}` : `Mixed gaze: supportive (${ben.map(nm).join(', ')}) and harder (${mal.map(nm).join(', ')}) planets both look at this house, so results are balanced and depend on timing.`
    findings.push({ tone: aspScore > 0 ? 'good' : aspScore < 0 ? 'bad' : 'mixed', head: 'Net influence on the house', text: txt })
    factors.push({ label: 'Planets looking at it', score: aspScore, text: txt })
  } else {
    findings.push({ tone: 'mixed', head: 'Net influence on the house', text: 'No planet looks at this house, so it runs on its lord and its own occupants with no outside help or pressure. Results depend more on your own effort.' })
    factors.push({ label: 'Planets looking at it', score: 0, text: 'No planet aspects it.' })
  }

  /* ---------- 4. kartari ---------- */
  const at = (n: number) => chart.byHouse[((n - 1 + 12) % 12) + 1]
  const prev = at(h - 1), next = at(h + 1)
  const allMal = (x: GrahaId[]) => x.length > 0 && x.every((g) => !benefic(g)), allBen = (x: GrahaId[]) => x.length > 0 && x.every(benefic)
  if (allMal(prev) && allMal(next)) { findings.push({ tone: dus ? 'good' : 'bad', head: 'Hemmed in by harder planets', text: dus ? 'Harder planets on both sides (papa kartari) squeeze this difficult house: the house\'s troubles get contained.' : 'Harder planets on both sides (papa kartari) squeeze the house: the area feels pressured and relief comes only when the lord or a benefic is strong.' }); factors.push({ label: 'Neighbouring houses', score: dus ? 1 : -1, text: 'Hemmed in by malefics on both sides.' }) }
  else if (allBen(prev) && allBen(next)) { findings.push({ tone: dus ? 'mixed' : 'good', head: 'Cushioned by supportive planets', text: 'Supportive planets on both sides (shubha kartari) wrap the house in protection: its matters are shielded.' }); factors.push({ label: 'Neighbouring houses', score: dus ? 0 : 1, text: 'Protected by benefics on both sides.' }) }

  /* ---------- 5. natural significator ---------- */
  if (GRAHAS[karakaId] && karakaId !== lordId) {
    const ks = stateOf(chart, karakaId), kp = P[karakaId]
    const ksc = ks.strong ? 1 : ks.weak ? -1 : 0
    const where = DUS.includes(kp.house) ? `sits in the ${ord(kp.house)} house, a difficult place` : `sits in the ${ord(kp.house)} house`
    findings.push({ tone: ksc > 0 ? 'good' : ksc < 0 ? 'bad' : 'info', head: `Significator ${nm(karakaId)}`, text: `${nm(karakaId)} is the planet that naturally stands for ${theme.split(',')[0]} and ${where}${ks.tags.length ? ` (${ks.tags.map((t) => t.label.toLowerCase()).join(', ')})` : ''}. ${ksc > 0 ? 'Its strength supports this house from behind the scenes.' : ksc < 0 ? 'Its weakness takes some of the natural support out of this house.' : 'It neither adds nor takes away much.'}` })
    factors.push({ label: 'Natural significator', score: ksc, text: `${nm(karakaId)}${ksc > 0 ? ' is strong.' : ksc < 0 ? ' is weak.' : ' is neutral.'}` })
  }

  /* ---------- 6. who activates this house ---------- */
  const act = [...new Set<GrahaId>([lordId, ...inside, ...aspecting])]
  findings.push({ tone: 'info', head: 'Planets that activate this house', text: `${act.map(nm).join(', ')}. This house tends to "speak" most in their dasha and antardasha periods (see Section 5), and when they transit it.` })

  /* ---------- planet conditions ---------- */
  const seen = new Set<GrahaId>(), states: PlanetState[] = []
  const addState = (id: GrahaId, role: string) => { if (seen.has(id)) { const s = states.find((x) => x.id === id); if (s) s.role += ` · ${role}`; return } seen.add(id); const s = stateOf(chart, id); states.push({ id, role, tags: s.tags, lines: s.lines }) }
  addState(lordId, 'house lord'); inside.forEach((id) => addState(id, 'inside'))
  if (GRAHAS[karakaId] && karakaId !== lordId) addState(karakaId, 'significator')

  /* ---------- yogas ---------- */
  const all = findYogas(chart)
  const yogasHere = all.filter((y) => y.houses.includes(h)), yogasElse = all.filter((y) => !y.houses.includes(h))

  /* ---------- verdict ---------- */
  const total = factors.reduce((a, f) => a + f.score, 0)
  const lab = dus
    ? total >= 2 ? { label: 'Troubles softened', tone: 'good' as Tone } : total >= -1 ? { label: 'Mixed', tone: 'mixed' as Tone } : { label: 'Troubles pronounced', tone: 'bad' as Tone }
    : total >= 4 ? { label: 'Well supported', tone: 'good' as Tone } : total >= 1 ? { label: 'Fairly supported', tone: 'good' as Tone } : total >= -1 ? { label: 'Mixed', tone: 'mixed' as Tone } : { label: 'Needs support', tone: 'bad' as Tone }
  const pos = factors.filter((f) => f.score > 0).map((f) => f.label.toLowerCase()), neg = factors.filter((f) => f.score < 0).map((f) => f.label.toLowerCase())
  const blurb = `${pos.length ? `Helped by: ${pos.join(', ')}.` : 'Nothing strongly helps this house.'} ${neg.length ? `Held back by: ${neg.join(', ')}.` : 'Nothing strongly holds it back.'}${dus ? ' (For a difficult house, "supported" means its problems are reduced.)' : ''}`

  /* ---------- what it needs ---------- */
  factors.filter((f) => f.score < 0).forEach((f) => {
    if (f.label === 'Lord\'s condition') needs.push(`The lord ${nm(lordId)} is weak, so ${theme} need its strength built up. Watch ${nm(lordId)}'s own dasha: it is when this area gets tested, and when care pays off most.`)
    else if (f.label === 'Lord\'s placement') needs.push(`The lord has gone to a difficult house, so ${theme} come after effort and some delay. A benefic looking at the lord or the house helps.`)
    else if (f.label === 'Planets inside') needs.push(`Heavy planets sit inside, so ${theme} need patient, steady handling more than sudden moves.`)
    else if (f.label === 'Planets looking at it') needs.push(`The gaze on this house is harsh: ${theme} benefit from deliberate, supportive habits rather than leaving things to luck.`)
    else if (f.label === 'Neighbouring houses') needs.push('The house is squeezed from both sides: it improves when the lord or a benefic is activated by dasha or transit.')
    else needs.push(`${nm(karakaId)} (the natural significator) is weak, so the "feel-good" side of ${theme} needs extra attention.`)
  })
  if (!inside.length && !ben.length) needs.push(`No planet inside and no supportive gaze: ${theme} lean entirely on ${nm(lordId)}, so look at where that lord is and how strong it is.`)
  if (!needs.length) needs.push(`Nothing is flagged here. What can still shake ${theme} is timing: check the dasha of ${act.slice(0, 3).map(nm).join(', ')}.`)
  const wk = states.filter((s) => s.tags.some((t) => t.tone === 'bad'))
  wk.forEach((s) => needs.push(`${nm(s.id)} is flagged (${s.tags.filter((t) => t.tone === 'bad').map((t) => t.label.toLowerCase()).join(', ')}): ${PLANET_ROLE_NEEDS[s.id]} is the part of this house that needs conscious support.`))

  return { verdict: { ...lab, score: total, blurb }, factors, findings, states, yogasHere, yogasElse, needs, lens: LENS[h] }
}