import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import type { Card } from '../../types/cards.js'

import BlackjackRounds from '#models/blackjack_round'
import BlackjackHands from '#models/blackjack_hand'
import GameRoom from '#models/game_room'
import Wallet from '#models/wallet'
import Transaction from '#models/transaction'

import { drawCard } from './drawCard.js'
import { handValue } from './handValue.js'
import { isBust } from './isBust.js'
import { settleHand } from './settleHand.js'
import RealtimeService from '#services/realtime_service'
import { isBlackjack } from './isBlackjack.js'

export async function resolveRound(round: BlackjackRounds, trx: TransactionClientContract)
{
	if (round.status === 'finished')
		return

	const hands = await BlackjackHands.query({ client: trx })
		.where('roundId', round.id)
		.where('betAmount', '>', 0)
		.orderBy('userId', 'asc')

		const handsCountByUser = new Map<number, number>()

		for (const hand of hands)
		{
			const count = handsCountByUser.get(hand.userId) ?? 0
			handsCountByUser.set(hand.userId, count + 1)
		}

	let dealerCards: Card[] = round.dealerCards ?? []

	const allBust = hands.length > 0 && hands.every((h) => isBust(h.cards ?? []))
	const allBlackjack = hands.length > 0 && hands.every((h) => isBlackjack(h.cards ?? []))

	if (!allBust || allBlackjack && handValue(dealerCards) === 11)
	{
		while (handValue(dealerCards) < 17)
		{
			dealerCards = [...dealerCards, drawCard()]
		}
	}

	round.dealerCards = dealerCards

	for (const hand of hands)
	{
		const bet = Number(hand.betAmount)
		const isSplit = (handsCountByUser.get(hand.userId) ?? 0) > 1

		const { result, payout } = settleHand(hand.cards ?? [], dealerCards, bet, isSplit)

		hand.result = result
		hand.payoutAmount = payout
		await hand.useTransaction(trx).save()

		if (payout > 0)
		{
			const wallet = await Wallet.query({ client: trx })
				.where('id', hand.walletId)
				.forUpdate()
				.firstOrFail()

			wallet.balance = Number(wallet.balance) + Number(payout)

			await wallet.useTransaction(trx).save()

			await Transaction.create(
				{ walletId: wallet.id, amount: payout, type: 'payout' },
				{ client: trx })
		}
	}

	round.status = 'finished'
	await round.useTransaction(trx).save()

	await GameRoom.query({ client: trx })
		.where('id', round.roomId)
		.update({ status: 'waiting' })

	await RealtimeService.emit(
		`blackjack:${round.roomId}`,
		'blackjack:updated',
		{
			action: 'hand_end',
			dealer:
			{
				cards: round.dealerCards,
				value: handValue(round.dealerCards ?? []),
			},
		})
}