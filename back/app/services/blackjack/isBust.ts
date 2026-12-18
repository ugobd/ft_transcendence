import { handValue } from '#services/blackjack/handValue'
import type { Card } from "../../types/cards.js";

export function isBust(cards: Card[]): boolean
{
    return handValue(cards) > 21;
}