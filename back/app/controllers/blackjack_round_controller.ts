
import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'

import GameRoom from '#models/game_room'
import RoomParticipant from '#models/room_participant'
import BlackjackRounds from '#models/blackjack_round'
import BlackjackHands from '#models/blackjack_hand'
import Wallet from '#models/wallet'
import Transaction from '#models/transaction'

import {betValidator} from '#validators/bet'

import { drawCard } from '#services/blackjack/drawCard'
import { handValue } from '#services/blackjack/handValue'
import { resolveIfReady } from '#services/blackjack/resolveIfReady'
import RealtimeService from '#services/realtime_service'


async function isInRoom(roomId: number, userId: number)
{
	const participant = await RoomParticipant.query()
		.where('roomId', roomId)
		.where('userId', userId)
		.first()

	return participant !== null
}

function roundQuery()
{
	return BlackjackRounds.query().preload('hands', (hands) =>
	{
		hands
			.orderBy('handNumber', 'asc')
			.preload('user', (user) => user.select('id', 'username'))
	})
}

export default class BlackjackRoundsController
{
	async current({ auth, params, response }: HttpContext)
	{
		const user = auth.user!

		if (!(await isInRoom(Number(params.id), user.id)))
		{
			return response.forbidden({ message: 'You are not in this room' })
		}

		const round = await roundQuery()
			.where('roomId', params.id)
			.orderBy('id', 'desc')
			.first()

		if (!round)
		{
			return response.notFound({ message: 'No round found' })
		}

		const isFinished = round.status === 'finished'

		return response.ok
		({
			...round.serialize(),

			isFinished,

			dealerValue: handValue(round.dealerCards ?? []),

			hands: round.hands.map((hand) =>
			({
				...hand.serialize(),
				value: handValue(hand.cards ?? []),
				status: hand.status,
			})),
		})
	}

	async show({ auth, params, response }: HttpContext)
	{
		const user = auth.user!

		const round = await roundQuery()
			.where('id', params.id)
			.first()

		if (!round)
		{
			return response.notFound({ message: 'Round not found' })
		}

		if (!(await isInRoom(round.roomId, user.id)))
		{
			return response.forbidden({ message: 'You are not in this room' })
		}

		return response.ok(round)
	}

	async index({ auth, params, response }: HttpContext)
	{
		const user = auth.user!

		if (!(await isInRoom(Number(params.id), user.id)))
		{
			return response.forbidden({ message: 'You are not in this room' })
		}

		const rounds = await roundQuery()
			.where('roomId', params.id)
			.where('status', 'finished')
			.orderBy('id', 'desc')
			.limit(20)

		return response.ok(rounds)
	}

	async start({ auth, params, response }: HttpContext)
	{
		const user = auth.user!

		const result = await db.transaction(async (trx) =>
		{
			const room = await GameRoom.query({ client: trx })
				.where('id', params.id)
				.forUpdate()
				.first()

			if (!room)
				return { error: 'room_not_found' as const }

			if (Number(room.hostId) !== Number(user.id))
				return { error: 'not_host' as const }

			if (room.status !== 'waiting')
				return { error: 'room_not_waiting' as const }

			const participant = await RoomParticipant.query({ client: trx })
				.where('roomId', room.id)
				.where('userId', user.id)
				.first()

			if (!participant || participant.role !== 'host')
				return { error: 'not_host' as const }

			const round = await BlackjackRounds.create
			({
				roomId: room.id,
				dealerCards: [],
				status: 'betting',
				bettingEndsAt: DateTime.now().plus({ seconds: 15 }),
			},
			{ client: trx })

			room.status = 'betting'
			await room.useTransaction(trx).save()

			return { round }
		})

		if ('error' in result)
		{
			if (result.error === 'room_not_found')
				return response.notFound({ message: 'Room not found' })

			if (result.error === 'not_host')
				return response.forbidden({ message: 'Only the host can start the round' })

			if (result.error === 'room_not_waiting')
				return response.conflict({ message: 'Room is not waiting' })
		}

		await RealtimeService.emit
		(
			`blackjack:${params.id}`,
			'blackjack:updated',
			{
				action: 'betting_started',
				roundId: result.round.id,
				bettingEndsAt: result.round.bettingEndsAt,
			}
		)

		setTimeout(() =>
		{
			this.finishBetting(result.round.id).catch((error) =>
			{
				console.error('Error finishing betting:', error)
			})
		}, 15_000)

		return response.created
		({
			message: 'Betting period started',
			round: result.round,
		})
	}

	async bet({ auth, params, request, response }: HttpContext)
	{
		const user = auth.getUserOrFail()
		const { bet } = await request.validateUsing(betValidator)

		const result = await db.transaction(async (trx) =>
		{
			const room = await GameRoom.query({ client: trx })
				.where('id', params.id)
				.forUpdate()
				.first()

			if (!room)
			{
				return { error: 'room_not_found' as const }
			}

			const participant = await RoomParticipant.query({ client: trx })
				.where('roomId', room.id)
				.where('userId', user.id)
				.first()

			if (!participant)
			{
				return { error: 'participant_not_in_room' as const }
			}

			if (participant.role === 'spectator')
			{
				return { error: 'spectators_cannot_bet' as const }
			}

			if (room.status !== 'betting')
			{
				return { error: 'betting_not_open' as const }
			}

			const round = await BlackjackRounds.query({ client: trx })
				.where('roomId', room.id)
				.where('status', 'betting')
				.forUpdate()
				.first()

			if (!round)
			{
				return { error: 'round_not_found' as const }
			}

			if (!round.bettingEndsAt || round.bettingEndsAt <= DateTime.now())
			{
				return { error: 'betting_time_expired' as const }
			}

			const hand = await BlackjackHands.query({ client: trx })
				.where('roundId', round.id)
				.where('userId', user.id)
				.where('handNumber', 1)
				.forUpdate()
				.first()

			if (hand)
			{
				hand.betAmount = bet
				await hand.useTransaction(trx).save()
			}
			else
			{
				const wallet = await Wallet.query({ client: trx })
					.where('userId', user.id)
					.firstOrFail()

				await BlackjackHands.create
				({
					roundId: round.id,
					userId: user.id,
					walletId: wallet.id,
					handNumber: 1,
					betAmount: bet,
					cards: [],
					status: 'playing',
				},
				{ client: trx })
			}
			return { success: true }
		})

		if ('error' in result)
		{
			return response.badRequest(result)
		}

		return response.ok(result)
	}

	private async finishPlayTime(roundId: number)
	{
		const existingRound = await BlackjackRounds.find(roundId)

		if (!existingRound)
			return

		const result = await db.transaction(async (trx) =>
		{
			const room = await GameRoom.query({ client: trx })
				.where('id', existingRound.roomId)
				.forUpdate()
				.first()

			const round = await BlackjackRounds.query({ client: trx })
				.where('id', roundId)
				.forUpdate()
				.first()

			if (!room || !round || round.status !== 'in_progress')
				return null

			await BlackjackHands.query({ client: trx })
				.where('roundId', round.id)
				.whereIn('status', ['playing', 'waiting'])
				.update({ status: 'stay' })

			const isFinished = await resolveIfReady(round, trx)

			const hands = await BlackjackHands.query({ client: trx })
				.where('roundId', round.id)
				.orderBy('userId', 'asc')
				.orderBy('handNumber', 'asc')

			return {
				roundId: round.id,
				isFinished,
				hands: hands.map((hand) =>
				({
					...hand.serialize(),
					value: handValue(hand.cards ?? []),
				})),
				dealer:
				{
					cards: round.dealerCards,
					value: handValue(round.dealerCards ?? []),
				},
			}
		})

		if (!result)
			return

		await RealtimeService.emit(
			`blackjack:${existingRound.roomId}`,
			'blackjack:updated',
			{
				action: 'hand_end',
				roundId: result.roundId,
				isFinished: result.isFinished,
				hands: result.hands,
			}
		)
	}

	private async finishBetting(roundId: number)
	{
		const existingRound = await BlackjackRounds.find(roundId)

		if (!existingRound)
			return

		const result = await db.transaction(async (trx) =>
		{
			const room = await GameRoom.query({ client: trx })
				.where('id', existingRound.roomId)
				.forUpdate()
				.first()

			if (!room || room.status !== 'betting')
				return { error: 'room_not_betting' as const }

			const round = await BlackjackRounds.query({ client: trx })
				.where('id', roundId)
				.forUpdate()
				.first()

			if (!round || round.status !== 'betting')
				return { error: 'round_not_betting' as const }

			if (!round.bettingEndsAt || round.bettingEndsAt > DateTime.now())
				return { error: 'betting_not_finished' as const }

			const hands = await BlackjackHands.query({ client: trx })
				.where('roundId', round.id)
				.where('status', 'playing')
				.orderBy('userId', 'asc')

			const activeHands = []

			for (const hand of hands)
			{
				const wallet = await Wallet.query({ client: trx })
					.where('id', hand.walletId)
					.forUpdate()
					.first()

				const bet = Number(hand.betAmount)

				if (!wallet || Number(wallet.balance) < bet || bet == 0)
				{
					hand.status = 'stay'
					await hand.useTransaction(trx).save()
					continue
				}

				wallet.balance = Number(wallet.balance) - bet
				await wallet.useTransaction(trx).save()

				await Transaction.create
				({
					walletId: wallet.id,
					amount: -bet,
					type: 'bet',
				}, { client: trx })

				const cards = [drawCard(), drawCard()]

				hand.cards = cards

				if (handValue(cards) === 21)
					hand.status = 'blackjack'
				else
					hand.status = 'playing'

				await hand.useTransaction(trx).save()

				activeHands.push(hand)
			}

			if (activeHands.length === 0)
			{
				round.status = 'finished'
				room.status = 'waiting'

				await round.useTransaction(trx).save()
				await room.useTransaction(trx).save()

				return {
					cancelled: true,
					roundId: round.id}
			}

			round.dealerCards = [drawCard()]
			round.status = 'in_progress'
			room.status = 'in_progress'

			const playEndsAt = DateTime.now().plus({ minutes: 1 })

			const resolved = await resolveIfReady(round, trx)

			if (!resolved)
			{
				await round.useTransaction(trx).save()
				await room.useTransaction(trx).save()
			}

			const activeIndex = activeHands.findIndex((hand) => hand.status === 'playing')

			return {
				playEndsAt,
				resolved,
				cancelled: false,
				roundId: round.id,
				activeIndex,
				dealer:
				{
					cards: round.dealerCards,
					value: handValue(round.dealerCards),
				},
				hands: activeHands.map((hand) =>
				({
					id: hand.id,
					userId: hand.userId,
					bet: hand.betAmount,
					cards: hand.cards,
					value: handValue(hand.cards ?? []),
					handNumber: hand.handNumber,
					status: hand.status,
				})),
			}
		})

		if ('error' in result)
		{
			console.error('finishBetting failed', result.error)
			return
		}

		if (result.cancelled)
		{
			await RealtimeService.emit(
				`blackjack:${existingRound.roomId}`,
				'blackjack:updated',
				{
					action: 'round_cancelled',
					roundId: result.roundId,
				})
			return
		}

		await RealtimeService.emit(
			`blackjack:${existingRound.roomId}`,
			'blackjack:updated',
			{
				action: 'round_started',
				playEndsAt: result.playEndsAt,
				roundId: result.roundId,
				dealer: result.dealer,
				hands: result.hands,
				activeIndex: result.activeIndex,
				isFinished: result.resolved,
			})

		if (!result.resolved)
		{
			setTimeout(() =>
			{
				this.finishPlayTime(result.roundId).catch((error) =>
				{
					console.error('Error finishing play time:', error)
				})
			}, 60_000)
		}
	}
}
