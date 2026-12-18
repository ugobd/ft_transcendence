import type { Card } from '../../types/cards.js'
import { handValue } from './handValue.js'
import { isBlackjack } from './isBlackjack.js'
import { isBust } from './isBust.js'

export type Settlement = { result: 'win' | 'lose' | 'draw', payout: number }

export function settleHand(player: Card[], dealer: Card[], bet: number, isSplit = false): Settlement
{
	if (isBust(player))
		return { result: 'lose', payout: 0 }

	const playerBJ = !isSplit && isBlackjack(player)
	const dealerBJ = isBlackjack(dealer)

	if (playerBJ && dealerBJ)
		return { result: 'draw', payout: bet }
	if (playerBJ)
		return { result: 'win', payout: bet * 2.5 }
	if (dealerBJ)
		return { result: 'lose', payout: 0 }

	if (isBust(dealer))
		return { result: 'win', payout: bet * 2 }

	const diff = handValue(player) - handValue(dealer)
	if (diff > 0)
		return { result: 'win', payout: bet * 2 }
	if (diff < 0)
		return { result: 'lose', payout: 0 }
	return { result: 'draw', payout: bet }
}