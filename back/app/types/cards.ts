export const SUIT = ['H', 'D', 'C', 'S'] as const
export const VALUE = ['AC', '02', '03', '04', '05', '06', '07', '08', '09', '10', 'JA', 'QU', 'KI'] as const

export type Value = (typeof VALUE)[number]
export type Suit = (typeof SUIT)[number]
export type Card = `${Value}${Suit}`