/** BPHS ch.4 data in our own words, index 0 = Aries. A missing field means the text does not give it (see docs/UNCLEAR.md). */
export interface SignInfo {
  verses: string; limb: string; strong: 'Day' | 'Night'; feet: string; build: string; features: string
  colour?: string; rising?: 'Head' | 'Back' | 'Head and back'; direction?: string; guna?: 'Satwa' | 'Rajas' | 'Tamas'
}

export const SIGN_INFO: SignInfo[] = [
  { verses: '6-7', limb: 'Head', colour: 'Blood red', build: 'Big', feet: 'Four', strong: 'Night', rising: 'Back', direction: 'East', guna: 'Rajas', features: 'Fiery, shows courage, lives in hills, linked with kings.' },
  { verses: '8', limb: 'Face', colour: 'White', build: 'Long', feet: 'Four', strong: 'Night', rising: 'Back', direction: 'South', features: 'Earthy, stands for villages and traders.' },
  { verses: '9', limb: 'Arms', colour: 'Grass green', build: 'Even', feet: 'Two', strong: 'Night', rising: 'Head', direction: 'West', features: 'Airy and windy; a man and woman with mace and lute; lives in villages.' },
  { verses: '10-11', limb: 'Heart', colour: 'Pale red', build: 'Bulky', feet: 'Many', strong: 'Night', rising: 'Back', guna: 'Satwa', features: 'Watery, goes to forests, stands for Brahmins.' },
  { verses: '12', limb: 'Stomach', colour: 'White', build: 'Large', feet: 'Four', strong: 'Day', rising: 'Head', direction: 'East', guna: 'Satwa', features: 'Royal, goes to forests.' },
  { verses: '13-14', limb: 'Hip', colour: 'Variegated', build: 'Medium', feet: 'Two', strong: 'Day', rising: 'Head', direction: 'South', guna: 'Tamas', features: 'A maiden holding grain and fire; hills; trading community; linked with storms.' },
  { verses: '15-16', limb: 'Below the navel', colour: 'Black', build: 'Medium', feet: 'Two', strong: 'Day', rising: 'Head', direction: 'West', guna: 'Rajas', features: 'Goes to land, stands for Sudras, can be harmful.' },
  { verses: '15-16', limb: 'Private parts', colour: 'Reddish brown', build: 'Slender', feet: 'Many', strong: 'Day', direction: 'North', features: 'Lives in holes, water and land; hairy, very sharp; stands for Brahmins.' },
  { verses: '17-18', limb: 'Thighs', colour: 'Tawny', build: 'Even', feet: 'Two in the first half, four in the second', strong: 'Night', rising: 'Head', direction: 'East', guna: 'Satwa', features: 'Fiery and royal, holds a bow, goes to land, splendid.' },
  { verses: '19-20', limb: 'Knees', colour: 'Variegated', build: 'Large', feet: 'Four in the first half, none in the second', strong: 'Night', rising: 'Back', direction: 'South', guna: 'Tamas', features: 'Earthy, goes to forests and land.' },
  { verses: '21', limb: 'Ankles', colour: 'Deep brown', build: 'Medium', feet: 'Two', strong: 'Day', rising: 'Head', direction: 'West', guna: 'Tamas', features: 'Airy; a man with a pot; goes to deep water; stands for Sudras.' },
  { verses: '22-24', limb: 'Feet', build: 'Medium', feet: 'None', strong: 'Night', rising: 'Head and back', direction: 'North', guna: 'Satwa', features: 'Watery; two fish head to tail; resolute.' },
]

/** v5: these alternate or repeat in order from Aries */
export const signClass = (i: number) => ({
  quality: (['Movable', 'Fixed', 'Dual'] as const)[i % 3],
  nature: i % 2 === 0 ? 'Malefic' as const : 'Benefic' as const,
  sex: i % 2 === 0 ? 'Male' as const : 'Female' as const,
  temperament: (['Bilious', 'Windy', 'Mixed', 'Phlegmatic'] as const)[i % 4],
})
