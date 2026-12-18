import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'

import Wallet from '#models/wallet'
import BlackjackHands from '#models/blackjack_hand'
import GameRoom from '#models/game_room'
import RoomParticipant from '#models/room_participant'
import BlackjackRounds from '#models/blackjack_round'
import Transaction from '#models/transaction'

import { drawCard } from '#services/blackjack/drawCard'
import { isBust } from '#services/blackjack/isBust'
import { resolveIfReady } from '#services/blackjack/resolveIfReady'
import { handValue } from '#services/blackjack/handValue'
import RealtimeService from '#services/realtime_service'


export default class BlackjackHandsController
{
	async mine({ auth, response }: HttpContext)
	{
		const hands = await BlackjackHands.query()
			.where('userId', auth.user!.id)
			.preload('round')
			.orderBy('id', 'desc')
			.limit(20)

		return response.ok(hands)
	}

	async show({ auth, params, response }: HttpContext)
	{
		const hand = await BlackjackHands.query()
			.where('id', params.id)
			.where('userId', auth.user!.id)
			.preload('round')
			.preload('user', (user) => user.select('id', 'username'))
			.first()

		if (!hand)
		{
			return response.notFound({ message: 'Hand not found' })
		}

		return response.ok(hand)
	}

	async activateNextHand(userId: number, roundId: number, trx: any)
	{
		const nextHand = await BlackjackHands.query({ client: trx })
			.where('roundId', roundId)
			.where('userId', userId)
			.where('status', 'waiting')
			.orderBy('handNumber', 'asc')
			.forUpdate()
			.first()

		if (nextHand)
		{
			nextHand.status = 'playing'
			await nextHand.useTransaction(trx).save()
		}
	}

	async hit({ auth, response, params }: HttpContext)
	{
		const user = auth.user!

		const result = await db.transaction(async (trx) =>
		{
			const room = await GameRoom.query({ client: trx })
				.where('id', params.id)
				.forUpdate()
				.first()

			if (!room)
				return { error: 'room_not_found' }

			const participant = await RoomParticipant.query({ client: trx })
				.where('roomId', room.id)
				.where('userId', user.id)
				.first()

			if (!participant)
				return { error: 'participant_not_in_room' }

			const round = await BlackjackRounds.query({ client: trx })
				.where('roomId', room.id)
				.where('status', 'in_progress')
				.first()

			if (!round)
				return { error: 'round_not_found' }

			const hand = await BlackjackHands.query({ client: trx })
				.where('roundId', round.id)
				.where('userId', user.id)
				.where('status', 'playing')
				.orderBy('handNumber', 'asc')
				.forUpdate()
				.first()

			if (!hand)
				return { error: 'you have finish playing with this hand' }

			hand.cards = [...(hand.cards ?? []), drawCard()]

			if (isBust(hand.cards))
				hand.status = 'bust'

			if (handValue(hand.cards) == 21)
				hand.status = 'stay'

			await hand.useTransaction(trx).save()

			if (hand.status !== 'playing')
				await this.activateNextHand(user.id, round.id, trx)

			const isFinished = await resolveIfReady(round, trx)

			const hands = await BlackjackHands.query({ client: trx })
				.where('roundId', round.id)
				.where('userId', user.id)
				.orderBy('handNumber', 'asc')

			return {
				roomId: room.id,
				roundId: round.id,
				userId: user.id,
				hands: hands.map((h) =>
				({
					...h.serialize(),
					value: handValue(h.cards ?? []),
				})),
				handIndex: hands.findIndex((h) => h.id === hand.id),
				activeIndex: hands.findIndex((h) => h.status === 'playing'),
				isFinished,
				dealerCards: isFinished ? round.dealerCards : null,
			}
		})

		if ('error' in result)
			return response.badRequest({ message: result.error })

	  	await RealtimeService.emit(
			`blackjack:${result.roomId}`,
			'blackjack:updated',
			{
				action: 'hand_updated',
				roundId: result.roundId,
				userId: result.userId,
				hands: result.hands,
				handIndex: result.handIndex,
				activeIndex: result.activeIndex,
				isFinished: result.isFinished,
				dealerCards: result.dealerCards,
			})

		return response.ok(result)
	}

	async double({auth, response, params}: HttpContext)
	{
		const user = auth.user!

		const result = await db.transaction(async (trx) =>
		{
			const room = await GameRoom.query({ client: trx })
				.where('id', params.id)
				.forUpdate()
				.first()

			if (!room)
				return { error: 'room_not_found' }

			const participant = await RoomParticipant.query({ client: trx })
				.where('roomId', room.id)
				.where('userId', user.id)
				.first()

			if (!participant)
				return { error: 'participant_not_in_room' }

			const round = await BlackjackRounds.query({ client: trx })
				.where('roomId', room.id)
				.where('status', 'in_progress')
				.first()

			if (!round)
				return { error: 'round_not_found' }

			const wallet = await Wallet.query({client: trx})
				.where('userId', user.id)
				.forUpdate()
				.firstOrFail()

			const hand = await BlackjackHands.query({ client: trx })
				.where('roundId', round.id)
				.where('userId', user.id)
				.where('status', 'playing')
				.orderBy('handNumber', 'asc')
				.forUpdate()
				.first()

			if (!hand)
				return { error: 'you have finish playing with this hand' }

			if ((hand.cards ?? []).length !== 2)
				return { error: 'double only on two cards' }

			const bet = Number(hand.betAmount)

			if (Number(wallet.balance) < bet)
				return { error: 'insufficient funds' }

			wallet.balance = Number(wallet.balance) - bet
			hand.betAmount = bet * 2

			await Transaction.create(
			{
				walletId: wallet.id,
				amount: -bet,
				type: 'bet'
			},
			{ client: trx })

			hand.cards = [...(hand.cards ?? []), drawCard()]

			if (isBust(hand.cards))
				hand.status = 'bust'
			else
				hand.status = 'stay'

			await wallet.useTransaction(trx).save()
			await hand.useTransaction(trx).save()

			await this.activateNextHand(user.id, round.id, trx)

			const isFinished = await resolveIfReady(round, trx)

			const hands = await BlackjackHands.query({ client: trx })
				.where('roundId', round.id)
				.where('userId', user.id)
				.orderBy('handNumber', 'asc')

			const wallets = await Wallet.query({ client: trx })
				.where('userId', user.id)
				.firstOrFail()

			return {
				roomId: room.id,
				roundId: round.id,
				userId: user.id,
				hands: hands.map((h) =>
				({
					...h.serialize(),
					value: handValue(h.cards ?? []),
				})),
				handIndex: hands.findIndex((h) => h.id === hand.id),
				activeIndex: hands.findIndex((h) => h.status === 'playing'),
				balance: Number(wallets.balance),
				isFinished,
				dealerCards: isFinished ? round.dealerCards : null,
			}
		})

		if ('error' in result)
			return response.badRequest({ message: result.error })

		await RealtimeService.emit(
			`blackjack:${result.roomId}`,
			'blackjack:updated',
			{
				action: 'hand_updated',
				roundId: result.roundId,
				userId: result.userId,
				hands: result.hands,
				handIndex: result.handIndex,
				activeIndex: result.activeIndex,
				isFinished: result.isFinished,
				dealerCards: result.dealerCards,
			})

		return response.ok(result)
	}

	async split({ auth, response, params }: HttpContext)
	{
		const user = auth.user!

		const result = await db.transaction(async (trx) =>
		{
			const room = await GameRoom.query({ client: trx })
				.where('id', params.id)
				.forUpdate()
				.first()

			if (!room)
				return { error: 'room not found' as const }

			const participant = await RoomParticipant.query({ client: trx })
				.where('roomId', room.id)
				.where('userId', user.id)
				.first()
			if (!participant)
				return { error: 'participant not in room' as const }

			const round = await BlackjackRounds.query({ client: trx })
				.where('roomId', room.id)
				.where('status', 'in_progress')
				.first()
			if (!round)
				return { error: 'round not found' as const }

			const hands = await BlackjackHands.query({ client: trx })
				.where('roundId', round.id)
				.where('userId', user.id)
				.orderBy('handNumber', 'asc')
				.forUpdate()

			const hand = hands.find((h) => h.status === 'playing')
			if (!hand)
				return { error: 'no active hand' as const }

			const cards = hand.cards ?? []
			if (cards.length !== 2 || handValue([cards[0]]) !== handValue([cards[1]]))
				return { error: 'cannot split' as const }

			const wallet = await Wallet.query({ client: trx })
				.where('userId', user.id)
				.forUpdate()
				.firstOrFail()

			const bet = Number(hand.betAmount)
			if (Number(wallet.balance) < bet)
				return { error: 'insufficient funds' as const }

			wallet.balance = Number(wallet.balance) - bet
			await wallet.useTransaction(trx).save()

			await Transaction.create(
				{ walletId: wallet.id, amount: -bet, type: 'bet' },
				{ client: trx })

			hand.cards = [cards[0], drawCard()]

			if (handValue(hand.cards) === 21)
				hand.status = 'stay'

			await hand.useTransaction(trx).save()

			const second = await BlackjackHands.create(
			{
				roundId: round.id,
				userId: user.id,
				walletId: wallet.id,
				handNumber: hands.length + 1,
				betAmount: bet,
				cards: [cards[1], drawCard()],
				status: 'waiting',
			},
			{ client: trx })

			if (handValue(second.cards ?? []) === 21)
				second.status = 'stay'

			await second.useTransaction(trx).save()

			let isFinished = false

			if (handValue([cards[0]]) === 11)
			{
				hand.status = 'stay'
				second.status = 'stay'

				await hand.useTransaction(trx).save()
				await second.useTransaction(trx).save()

				await this.activateNextHand(user.id, round.id, trx)
			}
			else if (hand.status !== 'playing')
			{
				await this.activateNextHand(user.id, round.id, trx)
			}

			isFinished = await resolveIfReady(round, trx)

			const updatedHands = await BlackjackHands.query({ client: trx })
				.where('roundId', round.id)
				.where('userId', user.id)
				.orderBy('handNumber', 'asc')

			const splitIndex = updatedHands.findIndex((h) => h.id === hand.id)

			return {
				roomId: room.id,
				roundId: round.id,
				userId: user.id,
				hands: updatedHands.map((h) =>
				({
					...h.serialize(),
					value: handValue(h.cards ?? []),
				})),
				splitIndex,
				activeIndex: updatedHands.findIndex((h) => h.status === 'playing'),
				isFinished,
				dealerCards: isFinished ? round.dealerCards : null,
				balance: Number(wallet.balance),
			}
		})

		if ('error' in result)
			return response.badRequest({ message: result.error })

		await RealtimeService.emit(
			`blackjack:${result.roomId}`,
			'blackjack:updated',
			{
				action: 'hand_updated',
				split: true,
				roundId: result.roundId,
				userId: result.userId,
				hands: result.hands,
				splitIndex: result.splitIndex,
				activeIndex: result.activeIndex,
				isFinished: result.isFinished,
				dealerCards: result.dealerCards,
			})

		return response.ok(result)
	}

	async stay({auth, response, params}: HttpContext)
	{
		const user = auth.user!

		const result = await db.transaction(async (trx) =>
		{
			const room = await GameRoom.query({ client: trx })
				.where('id', params.id)
				.forUpdate()
				.first()

			if (!room)
				return { error: 'room_not_found' }

			const participant = await RoomParticipant.query({ client: trx })
				.where('roomId', room.id)
				.where('userId', user.id)
				.first()

			if (!participant)
				return { error: 'participant_not_in_room' }

			const round = await BlackjackRounds.query({ client: trx })
				.where('roomId', room.id)
				.where('status', 'in_progress')
				.first()

			if (!round)
				return { error: 'round_not_found' }

			const hand = await BlackjackHands.query({ client: trx })
				.where('roundId', round.id)
				.where('userId', user.id)
				.where('status', 'playing')
				.orderBy('handNumber', 'asc')
				.forUpdate()
				.first()

			if (!hand)
				return { error: 'you have finish playing with this hand' }

			hand.status = 'stay'

			await hand.useTransaction(trx).save()

			await this.activateNextHand(user.id, round.id, trx)

			const isFinished = await resolveIfReady(round, trx)

			const hands = await BlackjackHands.query({ client: trx })
				.where('roundId', round.id)
				.where('userId', user.id)
				.orderBy('handNumber', 'asc')

			const activeIndex = hands.findIndex((h) => h.status === 'playing')

			return {
				roomId: room.id,
				roundId: round.id,
				userId: user.id,
				hands: hands.map((h) =>
				({
					...h.serialize(),
					value: handValue(h.cards ?? []),
				})),
				activeIndex,
				isFinished,
				dealerCards: isFinished ? round.dealerCards : null,
			}
		})

		if ('error' in result)
			return response.badRequest({ message: result.error })

		await RealtimeService.emit(
			`blackjack:${result.roomId}`,
			'blackjack:updated',
			{
				action: 'hand_updated',
				roundId: result.roundId,
				userId: result.userId,
				hands: result.hands,
				activeIndex: result.activeIndex,
				isFinished: result.isFinished,
				dealerCards: result.dealerCards,
			})

		return response.ok(result)
	}
}
