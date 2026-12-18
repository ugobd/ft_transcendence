import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import hash from '@adonisjs/core/services/hash'
import RealtimeService from '#services/realtime_service'

import GameRoom from '#models/game_room'
import RoomParticipant from '#models/room_participant'
import RoomInvite from '#models/room_invite'

import {createGameRoomValidator} from '#validators/createGameRoom'


export default class GameRoomsController
{
	async index({ response }: HttpContext)
	{
		const rooms = await GameRoom.query()
			.where('status', 'waiting')
			.withCount('participants', (q) =>
			{
				q
					.whereNot('role', 'spectator')
					.as('playersCount')
			})

		const list = rooms.map((room) =>
		({
			id: room.id,
			hostId: room.hostId,
			name: room.serverName,
			maxPlayers: room.maxPlayers,
			visibility: room.visibility,
			players: Number(room.$extras.playersCount),
		}))

		return response.ok(list)
	}

	async show({ auth, params, response }: HttpContext)
	{
		const room = await GameRoom.find(params.id)

		if (!room)
			return response.notFound('game room not found')

		if (room.visibility)
		{
			const user = auth.user!

			const participant = await RoomParticipant.query()
				.where('roomId', room.id)
				.where('userId', user.id)
				.first()

			const pendingInvite = await RoomInvite.query()
				.where('roomId', room.id)
				.where('toUserId', user.id)
				.where('status', 'pending')
				.first()

			if (!participant && !pendingInvite)
				return response.forbidden('You are not invited to this private room')
		}

		return response.ok(room)
	}

	async store({auth, request, response}: HttpContext)
	{
		const user = auth.user!
		const data = await request.validateUsing(createGameRoomValidator)

		if (data.visibility && !data.password)
		{
			return response.badRequest({Message: 'A password is required for a private room'})
		}

		const passwordHash = data.visibility && data.password
			? await hash.make(data.password)
			: null

		const room = await GameRoom.create
		({
			hostId: user.id,
			serverName: data.serverName,
			passwordHash,
			maxPlayers: data.maxPlayers,
			visibility: data.visibility,
			carpet: data.carpet,
		})

		await RoomParticipant.create({
			roomId: room.id,
			userId: user.id,
			role: 'host'
		})

		await RealtimeService.join(user.id, `blackjack:${room.id}`)

		return response.created(room)
	}

	async destroy({auth, params, response}: HttpContext)
	{
		const user = auth.user!
		const room = await GameRoom.find(params.id)

		if (!room || !user)
		{
			return response.notFound("game room not found")
		}
		if (user.id != room.hostId)
		{
			return response.unauthorized("you are not host")
		}

		if (room.status === 'betting' || room.status === 'in_progress')
		{
			return response.badRequest("wait for the game to end")
		}

		await RealtimeService.emit(
			`blackjack:${room.id}`,
			'blackjack:updated',
			{
				action: 'room_closed',
			})

		await room.delete()

		return response.ok("game room destroy")
	}

	async join({auth, params, request, response}: HttpContext)
	{
		const user = auth.user!
		const room = await GameRoom.find(params.id)
		const data = request.only(['password'])

		if (!room)
		{
			return response.notFound("room not found")
		}

		const alreadyJoined = await RoomParticipant.query()
			.where('roomId', room.id)
			.where('userId', user.id)
			.first()

		if (alreadyJoined)
			return response.conflict("you already joined this room")

		const pendingInvite = await RoomInvite.query()
			.where('roomId', room.id)
			.where('toUserId', user.id)
			.where('status', 'pending')
			.first()

		if (room.visibility)
		{
			if (!pendingInvite)
			{
				if (!room.passwordHash || !data.password)
					return response.unauthorized({ message: 'Invalid password' })

				const isValid = await hash.verify(
					room.passwordHash,
					data.password
				)

				if (!isValid)
					return response.unauthorized({ message: 'Invalid password' })
			}
		}

		const participant = await RoomParticipant.create(
		{
			roomId: room.id,
			userId: user.id,
		})

		if (pendingInvite)
		{
			pendingInvite.status = 'accepted'
			await pendingInvite.save()
		}

		await RealtimeService.join(user.id, `blackjack:${room.id}`)

		await RealtimeService.emit(
			`blackjack:${room.id}`,
			'blackjack:updated',
			{
				action: 'participants_updated',
			})

		return response.ok({message: 'you joined the game', participant})
	}

	async leave({ auth, params, response }: HttpContext)
	{
		const user = auth.user!

		const result = await db.transaction(async (trx) =>
		{
			const room = await GameRoom.query({ client: trx })
				.where('id', params.id)
				.forUpdate()
				.firstOrFail()

			if (room.status === 'in_progress' || room.status === 'betting')
				return { error: 'game_in_progress' as const }

			const me = await RoomParticipant.query({ client: trx })
				.where('roomId', room.id)
				.where('userId', user.id)
				.first()

			if (!me)
				return

			await me.delete()

			if (room.hostId !== user.id)
				return room.id

			const next = await RoomParticipant.query({ client: trx })
				.where('roomId', room.id)
				.whereNot('role', 'spectator')
				.orderBy('id', 'asc')
				.first()

			if (!next)
			{
				await room.delete()
				return
			}

			room.hostId = next.userId
			next.role = 'host'
			await room.save()
			await next.save()

			return room.id
		})

		if (typeof result === 'object' && result !== null && 'error' in result)
			return response.conflict({message: 'You cannot leave during a game'})

		if (result !== undefined)
		{
			await RealtimeService.emit(
				`blackjack:${result}`,
				'blackjack:updated',
				{
					action: 'participants_updated',
				})
		}

		return response.noContent()
	}

	async becomeGuest({ auth, params, response }: HttpContext)
	{
		const user = auth.user!

		const participant = await RoomParticipant.query()
			.where('roomId', params.id)
			.where('userId', user.id)
			.first()

		if (!participant)
		{
			return response.notFound({ message: 'Participant not found' })
		}

		const room = await GameRoom.find(params.id)

		if (!room)
		{
			return response.notFound({ message: 'room not found' })
		}

		if (room.status === 'in_progress' || room.status === 'betting')
		{
			return response.badRequest({message: 'room is in progress'})
		}

		if (participant.role !== 'spectator')
		{
			return response.badRequest({message: 'Only spectators can become guests',})
		}

		const playersCount = await RoomParticipant.query()
			.where('roomId', room.id)
			.whereNot('role', 'spectator')
			.count('* as total')

		const currentPlayers = Number(playersCount[0].$extras.total)

		if (currentPlayers >= room.maxPlayers)
		{
			return response.badRequest({message: 'Room is full'})
		}

		participant.role = 'guest'
		await participant.save()

		await RealtimeService.emit(
			`blackjack:${room.id}`,
			'blackjack:updated',
			{
				action: 'participants_updated',
			})

		return response.ok({participant})
	}

	async becomeSpectator({ auth, params, response }: HttpContext)
	{
		const user = auth.user!
		const roomId = Number(params.id)

		const result = await db.transaction(async (trx) =>
		{
			const room = await GameRoom.query({ client: trx })
				.where('id', roomId)
				.first()

			if (!room)
			{
				return { error: 'room not found' as const }
			}

			if (room.status === 'in_progress' || room.status === 'betting')
				return { error: 'game_in_progress' as const }

			const participant = await RoomParticipant.query({ client: trx })
				.where('roomId', room.id)
				.where('userId', user.id)
				.first()

			if (!participant)
			{
				return { error: 'participant not found' as const }
			}

			if (participant.role == 'spectator')
			{
				return { error: 'invalid role' as const }
			}

			if (participant.role === 'host')
			{
				const next = await RoomParticipant.query({ client: trx })
					.where('roomId', room.id)
					.where('role', 'guest')
					.whereNot('userId', user.id)
					.orderBy('id', 'asc')
					.first()

				if (!next)
				{
					await RoomParticipant.query({ client: trx })
						.where('roomId', room.id)
						.delete()

					await RealtimeService.emit
					(
						`blackjack:${room.id}`,
						'blackjack:updated',
						{
							action: 'room_closed',
						}
					)

					await room.useTransaction(trx).delete()

					return { deleted: true as const }
				}

				next.role = 'host'
				await next.useTransaction(trx).save()

				room.hostId = next.userId
				await room.useTransaction(trx).save()
			}

			participant.role = 'spectator'
			await participant.useTransaction(trx).save()

			return { participant, roomId: room.id, newHostId: room.hostId }
		})

		if (!result)
		{
			return response.notFound({ message: 'result if null' })
		}

		if ('error' in result)
		{
			if (result.error === 'room not found')
				return response.notFound({ message: 'Room not found' })

			if (result.error === 'participant not found')
				return response.notFound({ message: 'Participant not found' })

			if (result.error === 'game_in_progress')
				return response.conflict({ message: 'You cannot become a spectator during a game' })

			return response.badRequest({message: 'Only the host or a guest can become a spectator',})
		}

		if ('deleted' in result)
		{
			return response.abort({message: 'Room deleted because no player could become host',})
		}

		await RealtimeService.emit(
			`blackjack:${result.roomId}`,
			'blackjack:updated',
			{
				action: 'participants_updated',
			})

		return response.ok
		({
			message: 'You are now a spectator',
			participant: result.participant,
			newHostId: result.newHostId,
		})
	}

	async me({ auth, params, response }: HttpContext)
	{
		const user = auth.user!
		const room = await GameRoom.find(params.id)

		if (!room)
		{
			return response.notFound({message: 'not found'})
		}

		await user.load('wallet')

		const participant = await RoomParticipant.query()
			.where('roomId', room.id)
			.where('userId', user.id)
			.first()

		if (!participant)
		{
			return response.notFound({message: 'user is not in game'})
		}

		return response.ok
		({
			roomId: room.id,
			user,
			participant,
		})
	}
}