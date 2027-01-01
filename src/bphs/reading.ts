/** Arranges registry findings for the "Your reading" view. No rules and no screen code here. */
import { Finding, Link, Merged, mergeFindings } from './registry'
import type { Standing } from './calc/houseJudge'

const JUDGE = 11, LORD = 24

export function houseView(found: Finding[], house: number) {
  const here = found.filter((f) => f.house === house)
  const judge = here.filter((f) => f.source.chapter === JUDGE)
  const good = judge.some((f) => f.effect.includes('supported')), bad = judge.some((f) => f.effect.includes('weakened'))
  const standing: Standing = good && bad ? 'both' : good ? 'prospers' : bad ? 'suffers' : 'neither'
  return {
    standing,
    judgement: mergeFindings(judge),
    lord: mergeFindings(here.filter((f) => f.source.chapter === LORD)),
    /** lines with more sources come first */
    rules: mergeFindings(here.filter((f) => f.source.chapter !== JUDGE && f.source.chapter !== LORD)).sort((a, b) => b.sources.length - a.sources.length),
  }
}

export const topicView = (found: Finding[], topic: Finding['topic']) => mergeFindings(found.filter((f) => f.topic === topic))

const WORD: Record<Link['kind'], string> = { cancels: 'cancels', softens: 'softens', strengthens: 'strengthens', disagrees: 'disagrees with' }
/** Notes from other matching rules that cancel, change or disagree with this line. Both stay on screen. */
export const notesFor = (line: Merged, found: Finding[]): string[] =>
  found.flatMap((f) => (f.links ?? []).filter((l) => line.ids.includes(l.rule))
    .map((l) => `BPHS ch.${f.source.chapter} v${f.source.verses} ${WORD[l.kind]} this: ${f.effect}`))