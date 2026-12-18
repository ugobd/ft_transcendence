import { handValue } from '#services/blackjack/handValue'
import type { Card } from "../../types/cards.js";

export function isBlackjack(cards: Card[]): boolean
{
    return cards.length === 2 && handValue(cards) === 21;
}