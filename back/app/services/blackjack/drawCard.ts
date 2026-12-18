import { randomInt } from 'node:crypto'
import { SUIT, VALUE } from '../../types/cards.js'
import type { Card } from '../../types/cards.js'

export function drawCard(): Card
{
    const value = VALUE[randomInt(VALUE.length)]
    const suit = SUIT[randomInt(SUIT.length)]

    return `${value}${suit}`
}