import type { Rule } from '../types'
export type NabhasaGroup = 'Asraya' | 'Dala' | 'Akriti' | 'Sankhya'
// BPHS ch.35 (Santhanam). v50: results are felt in all dasa periods.
export const CH35: Rule<NabhasaGroup>[] = [
  { id: '35-rajju', group: 'Asraya', name: 'Rajju', verses: '7, 18', formed: 'All seven planets in movable signs.',
    when: { type: 'allInStyle', style: 'Movable' },
    effect: 'Loves wandering, charming, earns abroad; cruel and mischievous.' },
  { id: '35-musala', group: 'Asraya', name: 'Musala', verses: '7, 19', formed: 'All seven planets in fixed signs.',
    when: { type: 'allInStyle', style: 'Fixed' },
    effect: 'Honour, wisdom and wealth; dear to the ruler, famous, many sons, firm.' },
  { id: '35-nala', group: 'Asraya', name: 'Nala', verses: '7, 20', formed: 'All seven planets in dual signs.',
    when: { type: 'allInStyle', style: 'Dual' },
    effect: 'Uneven build, keen to gather money, very skilful, helps relatives, charming.' },
  // U-006
  { id: '35-maala', group: 'Dala', name: 'Maala', verses: '8, 21', formed: 'Benefics in at least three angles.',
    when: { type: 'anglesHolding', nature: 'benefic', min: 3 },
    effect: 'Always happy, with vehicles, clothes, food, pleasures, splendour and many women.' },
  // U-006
  { id: '35-sarpa', group: 'Dala', name: 'Sarpa', verses: '8, 22', formed: 'Malefics in at least three angles.',
    when: { type: 'anglesHolding', nature: 'malefic', min: 3 },
    effect: 'Crooked, cruel, poor and miserable; depends on others for food and drink.' },
  // U-007
  { id: '35-gada', group: 'Akriti', name: 'Gada', verses: '9-11, 23', formed: 'All planets in two successive angles.',
    when: { type: 'any', of: [{ type: 'fills', houses: [1, 4] }, { type: 'fills', houses: [4, 7] }, { type: 'fills', houses: [7, 10] }, { type: 'fills', houses: [10, 1] }] },
    effect: 'Always working for wealth; performs rites, skilled in scripture and song, rich in gold and gems.' },
  // U-007
  { id: '35-sakata', group: 'Akriti', name: 'Sakata', verses: '9-11, 24', formed: 'All planets in houses 1 and 7.',
    when: { type: 'fills', houses: [1, 7] },
    effect: 'Ill health, bad nails, foolish, poor, pulls carts for a living, without friends or relatives.' },
  // U-007
  { id: '35-vihanga', group: 'Akriti', name: 'Vihanga', verses: '9-11, 25', formed: 'All planets in houses 4 and 10.',
    when: { type: 'fills', houses: [4, 10] },
    effect: 'A roamer and messenger, lives by sexual dealings, shameless, quarrelsome.' },
  // U-007
  { id: '35-shringataka', group: 'Akriti', name: 'Shringataka', verses: '9-11, 26', formed: 'All planets in houses 1, 5 and 9.',
    when: { type: 'fills', houses: [1, 5, 9] },
    effect: 'Likes quarrels and battle; happy, rich, dear to the ruler, good wife; hates women.' },
  // U-007
  { id: '35-hala', group: 'Akriti', name: 'Hala', verses: '9-11, 27', formed: 'All planets in 2-6-10, 3-7-11 or 4-8-12.',
    when: { type: 'any', of: [{ type: 'fills', houses: [2, 6, 10] }, { type: 'fills', houses: [3, 7, 11] }, { type: 'fills', houses: [4, 8, 12] }] },
    effect: 'Eats much, very poor, a farmer or servant; miserable, agitated, left by friends and kin.' },
  // U-003
  { id: '35-vajra', group: 'Akriti', name: 'Vajra', verses: '9-11, 28', formed: 'Benefics in 1 and 7, malefics in 4 and 10.',
    when: { type: 'all', of: [{ type: 'natureWithin', nature: 'benefic', houses: [1, 7] }, { type: 'natureWithin', nature: 'malefic', houses: [4, 10] }] },
    effect: 'Happy early and late in life, brave, charming; without desires or fortune, hostile.' },
  // U-003
  { id: '35-yava', group: 'Akriti', name: 'Yava', verses: '9-11, 29', formed: 'Benefics in 4 and 10, malefics in 1 and 7.',
    when: { type: 'all', of: [{ type: 'natureWithin', nature: 'benefic', houses: [4, 10] }, { type: 'natureWithin', nature: 'malefic', houses: [1, 7] }] },
    effect: 'Keeps fasts and rules, does good works; wealth, happiness and sons in mid-life; generous, firm.' },
  // U-007
  { id: '35-kamala', group: 'Akriti', name: 'Kamala', verses: '12, 30', formed: 'All planets in the four angles.',
    when: { type: 'fills', houses: [1, 4, 7, 10] },
    effect: 'Rich, virtuous, long-lived, very famous, pure, many good deeds, kingly.' },
  // U-007
  { id: '35-vapi', group: 'Akriti', name: 'Vapi', verses: '12, 31', formed: 'All planets in all succedent or all cadent houses.',
    when: { type: 'any', of: [{ type: 'fills', houses: [2, 5, 8, 11] }, { type: 'fills', houses: [3, 6, 9, 12] }] },
    effect: 'Able to save; lasting wealth, happiness and sons, healthy eyes, kingly.' },
  // U-002
  { id: '35-yupa', group: 'Akriti', name: 'Yupa', verses: '13, 32', formed: 'All planets within houses 1 to 4.',
    when: { type: 'allWithin', houses: [1, 2, 3, 4] },
    effect: 'Spiritual knowledge, devoted to rites and vows, has a wife, strong, distinguished.' },
  // U-002
  { id: '35-shara', group: 'Akriti', name: 'Shara', verses: '13, 33', formed: 'All planets within houses 4 to 7.',
    when: { type: 'allWithin', houses: [4, 5, 6, 7] },
    effect: 'Makes arrows, heads a prison, earns through animals, eats meat, does torture and mean work.' },
  // U-002
  { id: '35-shakti', group: 'Akriti', name: 'Shakti', verses: '13, 34', formed: 'All planets within houses 7 to 10.',
    when: { type: 'allWithin', houses: [7, 8, 9, 10] },
    effect: 'Without wealth, unsuccessful, miserable, mean, lazy; long-lived, skilled in war, firm.' },
  // U-002
  { id: '35-danda', group: 'Akriti', name: 'Danda', verses: '13, 35', formed: 'All planets within houses 10 to 1.',
    when: { type: 'allWithin', houses: [10, 11, 12, 1] },
    effect: 'Loses sons and wife, poor, unkind, away from own people, serves low people.' },
  { id: '35-nauka', group: 'Akriti', name: 'Nauka', verses: '14, 36', formed: 'Each of the seven houses 1 to 7 occupied.',
    when: { type: 'fills', houses: [1, 2, 3, 4, 5, 6, 7] },
    effect: 'Lives by water; rich and famous, but wicked, wretched, dirty and miserly.' },
  { id: '35-koota', group: 'Akriti', name: 'Koota', verses: '14, 37', formed: 'Each of the seven houses 4 to 10 occupied.',
    when: { type: 'fills', houses: [4, 5, 6, 7, 8, 9, 10] },
    effect: 'A liar, heads a jail, poor, crafty, cruel, lives in hills and forts.' },
  { id: '35-chhatra', group: 'Akriti', name: 'Chhatra', verses: '14, 38', formed: 'Each of the seven houses 7 to 1 occupied.',
    when: { type: 'fills', houses: [7, 8, 9, 10, 11, 12, 1] },
    effect: 'Helps own people, kind, dear to rulers, very clever; happy early and late, long-lived.' },
  { id: '35-chapa', group: 'Akriti', name: 'Chapa', verses: '14, 39', formed: 'Each of the seven houses 10 to 4 occupied.',
    when: { type: 'fills', houses: [10, 11, 12, 1, 2, 3, 4] },
    effect: 'A liar and thief who keeps secrets, wanders forests, unlucky; happy in mid-life.' },
  // U-005
  { id: '35-ardha-chandra', group: 'Akriti', name: 'Ardha Chandra', verses: '40', formed: 'Formation pending.',
    when: { type: 'pending', unclear: 'U-005' },
    effect: 'Leads an army, splendid body, dear to the ruler, strong, has gems and gold.' },
  { id: '35-chakra', group: 'Akriti', name: 'Chakra', verses: '15, 41', formed: 'Each of houses 1, 3, 5, 7, 9, 11 occupied.',
    when: { type: 'fills', houses: [1, 3, 5, 7, 9, 11] },
    effect: 'An emperor before whom kings bow.' },
  { id: '35-samudra', group: 'Akriti', name: 'Samudra', verses: '15, 42', formed: 'Each of houses 2, 4, 6, 8, 10, 12 occupied.',
    when: { type: 'fills', houses: [2, 4, 6, 8, 10, 12] },
    effect: 'Many gems and much lasting wealth, pleasures, well liked, good nature.' },
  // U-008
  { id: '35-gola', group: 'Sankhya', name: 'Gola', verses: '16-17, 49', formed: 'Planets in 1 sign(s); no other Nabhasa yoga.',
    when: { type: 'signCount', count: 1 },
    effect: 'Strong; without wealth, learning or sense; dirty, sorrowful.' },
  // U-008
  { id: '35-yuga', group: 'Sankhya', name: 'Yuga', verses: '16-17, 48', formed: 'Planets in 2 sign(s); no other Nabhasa yoga.',
    when: { type: 'signCount', count: 2 },
    effect: 'Heretic, poor, cast off; without sons, mother or virtues.' },
  // U-008
  { id: '35-shoola', group: 'Sankhya', name: 'Shoola', verses: '16-17, 47', formed: 'Planets in 3 sign(s); no other Nabhasa yoga.',
    when: { type: 'signCount', count: 3 },
    effect: 'Sharp, lazy, without wealth, harsh, shunned; brave and famous in war.' },
  // U-008
  { id: '35-kedara', group: 'Sankhya', name: 'Kedara', verses: '16-17, 46', formed: 'Planets in 4 sign(s); no other Nabhasa yoga.',
    when: { type: 'signCount', count: 4 },
    effect: 'Useful to many, farmer, truthful, happy, fickle, wealthy.' },
  // U-008
  { id: '35-pasha', group: 'Sankhya', name: 'Pasha', verses: '16-17, 45', formed: 'Planets in 5 sign(s); no other Nabhasa yoga.',
    when: { type: 'signCount', count: 5 },
    effect: 'Risk of prison; skilled at work, deceitful, talkative, lacks good qualities, many servants.' },
  // U-008
  { id: '35-dama', group: 'Sankhya', name: 'Dama', verses: '16-17, 44', formed: 'Planets in 6 sign(s); no other Nabhasa yoga.',
    when: { type: 'signCount', count: 6 },
    effect: 'Helpful, honestly rich, very famous, many sons and gems, courageous.' },
  // U-008
  { id: '35-vallaki', group: 'Sankhya', name: 'Vallaki', verses: '16-17, 43', formed: 'Planets in 7 sign(s); no other Nabhasa yoga.',
    when: { type: 'signCount', count: 7 },
    effect: 'Loves song, dance and instruments; skilful, happy, wealthy, a leader.' },
]