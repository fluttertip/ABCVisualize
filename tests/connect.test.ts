// Every chapter screen must be reachable from the app entry. Run with: npx tsx tests/connect.test.ts
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, normalize } from 'node:path'

const seen = new Set<string>()
const isFile = (p: string) => existsSync(p) && statSync(p).isFile()

function walk(file: string) {
  if (seen.has(file)) return
  seen.add(file)
  for (const m of readFileSync(file, 'utf8').matchAll(/(?:\bfrom|\bimport)\s+['"](\.[^'"]+)['"]/g)) {
    const base = normalize(join(dirname(file), m[1]))
    const next = [base, `${base}.ts`, `${base}.tsx`].find(isFile)
    if (next && /\.tsx?$/.test(next)) walk(next)
  }
}

walk(normalize('src/main.tsx'))
const screens = readdirSync('src/components').filter((f) => /^(Classical|Longevity|Basics|Signs|Ch6|Ch7|Ch8)Section\.tsx$|^(YourReading|ReadingLines|ExperimentalBox|HouseExtras)\.tsx$/.test(f))
const missing = screens.filter((f) => !seen.has(normalize(`src/components/${f}`)))
if (missing.length) { console.error('Not reachable from the app:', missing.join(', ')); process.exit(1) }
console.log(`connect: all ${screens.length} chapter screens are reachable`)