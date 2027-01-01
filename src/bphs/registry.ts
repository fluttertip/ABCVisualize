/**
 * One list of every rule set. To add knowledge, add an entry to RULE_SETS (see docs/ADDING_KNOWLEDGE.md).
 * The rule files stay as they are; this only wraps them with book, chapter, verse, topic and condition.
 */
import type { ChartData } from '../lib/chart'
import type { GrahaId } from '../lib/constants'
import { match } from './engine'
import { factsOf, lordFactsOf } from './facts'
import { houseContext, HouseRule } from './houseConditions'
import { yogaMatcher } from './yogaConditions'
import { judgeRules } from './rules/ch11'
import { isSensitive } from './sensitive'
import type { Rule } from './types'
import { CH12_BIRTH, CH12_BODY, CH12_HEALTH } from './rules/ch12'
import { CH13_EYES, CH13_SPEECH, CH13_WEALTH } from './rules/ch13'
import { CH14_ADVERSE, CH14_COBORN, CH14_GENERAL, CH14_SEX } from './rules/ch14'
import { CH15_COMFORTS, CH15_PEOPLE, CH15_VEHICLES } from './rules/ch15'
import { CH16_CHILDREN, CH16_HARSH, CH16_NUMBER, CH16_TIMING } from './rules/ch16'
import { CH17_FACE, CH17_KIN_DISEASES, CH17_RELATIVES, CH17_SELF, CH17_SKIN, CH17_TIMING, CH17_ULCERS, CH17_YEARS, diseasesIn } from './rules/ch17'
import { CH18_LOSS, CH18_MARRIAGE, CH18_NUMBER, CH18_TIMING } from './rules/ch18'
import { CH19_LONG, CH19_SHORT } from './rules/ch19'
import { CH20_FATHER, CH20_FORTUNE, CH20_HARSH, CH20_LACK } from './rules/ch20'
import { CH21_CAREER, CH21_HARSH } from './rules/ch21'
import { CH22_GAINS } from './rules/ch22'
import { CH23_HARSH, CH23_SPENDING } from './rules/ch23'
import { CH24 } from './rules/ch24'
import { ch34Planets, ch34Yogas } from './rules/ch34'
import { CH35 } from './rules/ch35'
import { CH43_YOGAS } from './rules/ch43Yogas'

export type Topic = 'houses' | 'yogas' | 'planets' | 'strength' | 'longevity' | 'reference'
export const BOOKS = { bphs: 'Brihat Parashara Hora Shastra (Santhanam), Vol. 1' }
export type BookId = keyof typeof BOOKS

export interface Source { book: BookId; chapter: number; verses: string }
/** For later chapters and books: this rule cancels, changes or disagrees with another rule (by id). */
export interface Link { kind: 'cancels' | 'softens' | 'strengthens' | 'disagrees'; rule: string }
export interface Entry {
  id: string; source: Source; topic: Topic; house?: number; section: string
  condition: string; effect: string; sensitive: boolean; links?: Link[]
}
export interface Finding extends Entry { from?: 'moon' }

export interface Input { chart: ChartData; ratios?: Partial<Record<GrahaId, number>>; mandiSign?: number }

interface Meta { book?: BookId; chapter: number; topic: Topic; house?: number; section: string; sensitive?: boolean }
export interface RuleSet { entries: Entry[]; find: (input: Input) => Finding[] }

type Raw = { id: string; verses: string; formed: string; effect: string; links?: Link[] }
const entry = (m: Meta, r: Raw): Entry => ({
  id: r.id, source: { book: m.book ?? 'bphs', chapter: m.chapter, verses: r.verses }, topic: m.topic, house: m.house,
  section: m.section, condition: r.formed, effect: r.effect, sensitive: m.sensitive || isSensitive(r.effect), links: r.links,
})
const set = <R extends Raw>(m: Meta, rules: R[], matched: (input: Input) => R[]): RuleSet => ({
  entries: rules.map((r) => entry(m, r)),
  find: (input) => matched(input).map((r) => entry(m, r)),
})
const houseSet = (m: Meta, rules: HouseRule[]) =>
  set(m, rules, (i) => houseContext(i.chart, i.ratios, 'lagna', { mandiSign: i.mandiSign }).match(rules))
const inHouse = (chapter: number, house: number, section: string, rules: HouseRule[], sensitive = false) =>
  houseSet({ chapter, house, section, sensitive, topic: 'houses' }, rules)

/** ch.24: one set per house lord */
const lordSets = Array.from({ length: 12 }, (_, i) => {
  const rules: Rule[] = CH24.filter((r) => r.group === `L${i + 1}`)
  return set({ chapter: 24, house: i + 1, section: 'House lord', topic: 'houses' }, rules, (x) => match(rules, lordFactsOf(x.chart, x.ratios)))
})

/** ch.11 v14-16: the tests for whether a house thrives or suffers */
const judgeSets = Array.from({ length: 12 }, (_, i) => {
  const { good, bad } = judgeRules(i + 1)
  const label = (rules: HouseRule[], effect: string) => rules.map((r) => ({ ...r, id: `11-h${i + 1}-${r.id}`, effect }))
  const rules = [...label(good, 'This house is supported.'), ...label(bad, 'This house is weakened.')]
  return inHouse(11, i + 1, 'Judgement', rules)
})

/** ch.34: lines are built from the chart; `entries` only describes the set */
const ch34 = (topic: Topic, section: string, verses: string, build: (c: ChartData) => Parameters<typeof entry>[1][]): RuleSet => {
  const m: Meta = { chapter: 34, topic, section }
  return {
    entries: [entry(m, { id: `34-set-${topic}`, verses, formed: 'Depends on the rising sign and house lords.', effect: section })],
    find: (i) => build(i.chart).map((r) => entry(m, r)),
  }
}

/** ch.35 v16-17: Sankhya yogas count only when no other Nabhasa yoga forms */
const nabhasaSet = set({ chapter: 35, topic: 'yogas', section: 'Nabhasa yogas' }, CH35, (x) => {
  const facts = factsOf(x.chart)
  const main = match(CH35.filter((r) => r.group !== 'Sankhya'), facts)
  return main.length ? main : match(CH35.filter((r) => r.group === 'Sankhya'), facts)
})

const yogas43 = set({ chapter: 43, topic: 'longevity', section: 'Longevity yogas', sensitive: true },
  CH43_YOGAS.map((y) => ({ ...y, effect: y.result })), (x) => yogaMatcher(x.chart, x.ratios ?? {})(CH43_YOGAS).map((y) => ({ ...y, effect: y.result })))

/** ch.12 v11: the body lines are also read with the Moon's sign as the ascendant */
const fromMoon: RuleSet = {
  entries: [],
  find: (i) => houseContext(i.chart, i.ratios, 'moon').match(CH12_BODY)
    .map((r) => ({ ...entry({ chapter: 12, house: 1, section: 'From the Moon', topic: 'houses' }, r), from: 'moon' as const })),
}

export const RULE_SETS: RuleSet[] = [
  ...judgeSets,
  ...lordSets,
  inHouse(12, 1, 'Body and health', [...CH12_BODY, ...CH12_HEALTH]), inHouse(12, 1, 'Birth', CH12_BIRTH), fromMoon,
  inHouse(13, 2, 'Wealth', CH13_WEALTH), inHouse(13, 2, 'Eyes', CH13_EYES), inHouse(13, 2, 'Speech', CH13_SPEECH),
  inHouse(14, 3, 'Courage', CH14_GENERAL), inHouse(14, 3, 'Brothers and sisters', [...CH14_SEX, ...CH14_COBORN]), inHouse(14, 3, 'Single planets', CH14_ADVERSE),
  inHouse(15, 4, 'Home', CH15_COMFORTS), inHouse(15, 4, 'Mother and relatives', CH15_PEOPLE), inHouse(15, 4, 'Vehicles', CH15_VEHICLES),
  inHouse(16, 5, 'Children', [...CH16_CHILDREN, ...CH16_NUMBER]), inHouse(16, 5, 'Timing', CH16_TIMING), inHouse(16, 5, 'Harsh verses', CH16_HARSH, true),
  inHouse(17, 6, 'Body', [...CH17_ULCERS, ...CH17_SELF, ...CH17_FACE, ...diseasesIn(1)]), inHouse(17, 6, 'Trouble in certain years', CH17_YEARS, true),
  inHouse(17, 6, 'Long illness', [...CH17_SKIN, ...CH17_TIMING], true), inHouse(17, 6, 'Relatives', [...CH17_RELATIVES, ...CH17_KIN_DISEASES], true),
  inHouse(18, 7, 'Marriage', [...CH18_MARRIAGE, ...CH18_NUMBER]), inHouse(18, 7, 'Time of marriage', CH18_TIMING), inHouse(18, 7, 'Loss of spouse', CH18_LOSS, true),
  inHouse(19, 8, 'Long life', CH19_LONG, true), inHouse(19, 8, 'Short life', CH19_SHORT, true),
  inHouse(20, 9, 'Fortune', [...CH20_FORTUNE, ...CH20_LACK]), inHouse(20, 9, 'Father', CH20_FATHER), inHouse(20, 9, 'Loss of father', CH20_HARSH, true),
  inHouse(21, 10, 'Career', CH21_CAREER), inHouse(21, 10, 'Difficulties in work', CH21_HARSH, true),
  inHouse(22, 11, 'Gains', CH22_GAINS),
  inHouse(23, 12, 'Spending and travel', CH23_SPENDING), inHouse(23, 12, 'Harsh verses', CH23_HARSH, true),
  ch34('planets', 'Role by rising sign', '2-44', ch34Planets),
  ch34('yogas', 'Yogakarakas and Raja yogas', '11-44', ch34Yogas),
  nabhasaSet,
  yogas43,
]

/** Tables and calculations: no match condition, so they are listed here and keep their own screens. */
export const TABLES: { chapter: number; topic: Topic; title: string }[] = [
  { chapter: 3, topic: 'planets', title: 'Planet basics' }, { chapter: 4, topic: 'reference', title: 'Signs' },
  { chapter: 6, topic: 'strength', title: 'Divisions and grades' }, { chapter: 7, topic: 'strength', title: 'Using divisions' },
  { chapter: 8, topic: 'reference', title: 'Sign aspects' }, { chapter: 34, topic: 'reference', title: 'Lordship rules' }, { chapter: 43, topic: 'longevity', title: 'Book arithmetic' },
]

export const allEntries = (): Entry[] => RULE_SETS.flatMap((s) => s.entries)
export const findAll = (input: Input): Finding[] => RULE_SETS.flatMap((s) => s.find(input))

export interface Merged extends Omit<Finding, 'source' | 'condition'> { sources: Source[]; why: string[]; ids: string[] }
/** Same words about the same house become one line that keeps every source and reason. */
export function mergeFindings(found: Finding[]): Merged[] {
  const out = new Map<string, Merged>()
  for (const { source, condition, ...f } of found) {
    const key = [f.topic, f.house ?? '', f.from ?? '', f.effect.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()].join('|')
    const old = out.get(key)
    if (!old) { out.set(key, { ...f, sources: [source], why: [condition], ids: [f.id] }); continue }
    old.sources.push(source); old.why.push(condition); old.ids.push(f.id); old.sensitive ||= f.sensitive
    if (f.links) old.links = [...(old.links ?? []), ...f.links]
  }
  return [...out.values()]
}