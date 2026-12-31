import { nabhasa } from '../src/lib/classical'
const chart = (h: number[]) => {
  const ids = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn']
  return { placements: Object.fromEntries(ids.map((id, i) => [id, { house: h[i], rashiIdx: h[i] - 1 }])) } as any   // Aries ascendant
}
let failed = 0
const check = (label: string, houses: number[], want: string[]) => {
  const got = nabhasa(chart(houses)).map((y) => y.name).sort().join(), exp = [...want].sort().join()
  if (got !== exp) failed++
  console.log(got === exp ? 'ok  ' : 'FAIL', label, got)
}
check('stellium in 1st', [1, 1, 1, 1, 1, 1, 1], ['Rajju', 'Yupa', 'Danda'])
check('1 and 7', [1, 1, 7, 7, 1, 7, 1], ['Rajju', 'Sakata'])
check('four angles', [1, 4, 7, 10, 1, 4, 7], ['Rajju', 'Maala', 'Kamala'])
check('Vajra', [4, 1, 10, 7, 1, 7, 4], ['Rajju', 'Vajra', 'Kamala'])
check('Nauka', [1, 2, 3, 4, 5, 6, 7], ['Nauka'])
check('Chakra', [1, 3, 5, 7, 9, 11, 1], ['Chakra'])
check('Sankhya only', [1, 2, 3, 5, 6, 8, 9], ['Vallaki'])
// Mercury shares a sign with Mars, so it is malefic (Ch.3 v11) and Maala no longer forms
check('Asraya blocks Sankhya', [1, 1, 4, 4, 1, 10, 10], ['Rajju', 'Sarpa'])
if (failed) throw new Error(`${failed} failed`)