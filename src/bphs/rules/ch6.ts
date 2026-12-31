/**
 * BPHS ch.6: names of the parts of the divisions and the Varga grades. Data only.
 * The sign each part falls in is in lib/vargas.ts (checked against v5-32; it matched).
 */
const words = (s: string) => s.split(', ')

/** v2-4: the sixteen divisions, by D-number. */
export const VARGA_NAMES: Record<number, string> = {
  1: 'Rasi', 2: 'Hora', 3: 'Drekkana', 4: 'Chaturthamsa', 7: 'Saptamamsa', 9: 'Navamsa', 10: 'Dasamamsa', 12: 'Dvadasamsa',
  16: 'Shodasamsa', 20: 'Vimsamsa', 24: 'Chaturvimsamsa', 27: 'Saptavimsamsa (Bhamsa)', 30: 'Trimsamsa', 40: 'Khavedamsa', 45: 'Akshavedamsa', 60: 'Shashtiamsa',
}

export const D3_DEITIES = words('Narada, Agastya, Durvasa')                                   // v7-8
export const D4_DEITIES = words('Sanaka, Sananda, Kumara, Sanatana')                          // v9
export const D7_NAMES = words('Kshara, Ksheera, Dadhi, Ghrita, Ikshu Rasa, Madya, Suddha Jala')   // v10-11, reversed in even signs
/** v12: order for movable, fixed and dual signs, exactly as the verse lists them (U-094). */
export const D9_NAMES = [words('Deva, Manushya, Rakshasa'), words('Manushya, Rakshasa, Deva'), words('Rakshasa, Manushya, Deva')]
export const D10_DEITIES = words('Indra, Agni, Yama, Rakshasa, Varuna, Vayu, Kubera, Isana, Brahma, Ananta')  // v13-14, reversed in even signs
export const D12_DEITIES = words('Ganesa, Ashwini Kumara, Yama, Sarpa')                       // v15
export const D16_DEITIES = words('Brahma, Vishnu, Siva, Surya')                               // v16, reversed in even signs
export const D20_ODD = words('Kali, Gauri, Jaya, Lakshmi, Vijaya, Vimala, Sati, Tara, Jvalamukhi, Sveta, Lalita, Bagalamukhi, Pratyangira, Sachi, Raudri, Bhavani, Varada, Jaya, Tripura, Sumukhi')  // v17-21
export const D20_EVEN = words('Daya, Megha, Chinnasi, Pisachini, Dhumavati, Matangi, Bala, Bhadra, Aruna, Anala, Pingala, Chuchchuka, Ghora, Varahi, Vaishnavi, Sita, Bhuvanesvari, Bhairavi, Mangala, Aparajita')
export const D24_DEITIES = words('Skanda, Parsudhara, Anala, Visvakarma, Bhaga, Mitra, Maya, Antaka, Vrishadhvaja, Govinda, Madana, Bhima')  // v22-23, reversed in even signs
export const D27_DEITIES = words('Ashwini Kumara, Yama, Agni, Brahma, Chandra, Isa, Aditi, Jiva, Ahi, Pitara, Bhaga, Aryama, Surya, Tvashta, Marut, Sakragni, Mitra, Vasava, Rakshasa, Varuna, Visvadeva, Govinda, Vasu, Varuna, Ajapa, Ahirbudhnya, Pusha')  // v24-26, reversed in even signs
export const D30_DEITIES = words('Agni, Vayu, Indra, Kubera, Varuna')                         // v27-28, reversed in even signs
export const D40_DEITIES = words('Vishnu, Chandra, Marichi, Tvashta, Dhata, Siva, Ravi, Yama, Yaksha, Gandharva, Kala, Varuna')  // v29-30
/** v31-32: order for movable, fixed and dual signs. */
export const D45_DEITIES = [words('Brahma, Siva, Vishnu'), words('Siva, Vishnu, Brahma'), words('Vishnu, Brahma, Siva')]

/** v33-41: odd-sign order; even signs take the names in reverse. */
export const D60_NAMES = words('Ghora, Rakshasa, Deva, Kubera, Yaksha, Kinnara, Bhrashta, Kulaghna, Garala, Vahni, Maya, Purishaka, Apampathi, Marutvan, Kala, Sarpa, Amrita, Indu, Mridu, Komala, Heramba, Brahma, Vishnu, Mahesvara, Deva, Ardra, Kalinasa, Kshitisa, Kamalakara, Gulika, Mrityu, Kaala, Davagni, Ghora, Yama, Kantaka, Sudha, Amrita, Purnachandra, Vishadagdha, Kulanasa, Vamsakshaya, Utpata, Kaala, Saumya, Komala, Sitala, Karaladamshtra, Chandramukhi, Pravina, Kalapavaka, Dandayudha, Nirmala, Saumya, Krura, Atisitala, Amrita, Payodhi, Bhramana, Chandrarekha')
/** Translator's table after v41 (not the verse): which of the 60 names are malefic, by odd-sign number. 27 is disputed. */
export const D60_MALEFIC_NOTE = [1, 2, 7, 8, 9, 10, 11, 12, 15, 16, 30, 31, 32, 33, 34, 35, 36, 40, 41, 42, 43, 44, 48, 51, 52, 55, 59]

/** v42-53: the four groupings. Grade names start at a count of 2 good divisions. */
export interface VargaGroup { key: 'shad' | 'sapta' | 'dasa' | 'shodasa'; name: string; divisions: number[]; grades: string[] }
const SHAD = [1, 2, 3, 9, 12, 30]
export const VARGA_GROUPS: VargaGroup[] = [
  { key: 'shad', name: 'Shad Varga (6)', divisions: SHAD, grades: words('Kimsuka, Vyanjana, Chamara, Chatra, Kundala') },
  { key: 'sapta', name: 'Sapta Varga (7)', divisions: [...SHAD, 7], grades: words('Kimsuka, Vyanjana, Chamara, Chatra, Kundala, Mukuta') },
  { key: 'dasa', name: 'Dasa Varga (10)', divisions: [...SHAD, 7, 10, 16, 60], grades: words('Parijata, Uttama, Gopura, Simhasana, Paravata, Devaloka, Brahmaloka, Sakravahana, Sridhama') },
  { key: 'shodasa', name: 'Shodasa Varga (16)', divisions: [...SHAD, 7, 10, 16, 60, 4, 20, 24, 27, 40, 45], grades: words('Bhedaka, Kusuma, Nagapushpa, Kanduka, Kerala, Kalpavriksha, Chandanavana, Purnachandra, Uchchaisrava, Dhanvantari, Suryakanta, Vidruma, Sakrasimhasana, Goloka, Sri Vallabha') },
]