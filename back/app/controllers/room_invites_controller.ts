import type { HttpContext } from '@adonisjs/core/http'
import RoomInvite from '#models/room_invite'
import GameRoom from '#models/game_room'
import User from '#models/user'
import Notification from '#models/notification'
import Message from '#models/message'
import RealtimeService from '#services/realtime_service'
import Chat from '#models/chat'
import ChatUser from '#models/chat_user'

export default class RoomInvitesController
{
	async index({ auth, response }: HttpContext)
	{
		const user = auth.user!

		const invites = await RoomInvite.query()
			.where('fromUserId', user.id)
			.orWhere('toUserId', user.id)

		return response.ok(invites)
	}

	async show({ auth, params, response }: HttpContext)
	{
		const user = auth.user!

		const invite = await RoomInvite.query()
			.where('id', params.id)
			.where((query) =>
			{
				query
					.where('fromUserId', user.id)
					.orWhere('toUserId', user.id)
			})
			.first()

		if (!invite)
			return response.notFound("room invite not found")

		return response.ok(invite)
	}

	async store({auth, request, response}: HttpContext)
	{
		const data = await request.only(['roomId', 'toUserId'])
		const from_user = auth.user!
		const game_room = await GameRoom.find(data.roomId)
		const to_user = await User.find(data.toUserId)

		if (from_user.id === to_user?.id)
			return response.badRequest("you cannot invite yourself")

		if (!game_room)
		{
			return response.notFound("game room not found")
		}
		if (!from_user || !to_user)
		{
			return response.notFound("users not found")
		}

		const chat = await Chat.query()
			  .whereIn('id', ChatUser.query().select('chat_id').where('user_id', from_user.id))
			  .whereIn('id', ChatUser.query().select('chat_id').where('user_id', to_user.id))
			  .where('num_user', 2)
			  .first()
		if (!chat)
		{
			return response.notFound('chat not found')
		}
		const chat_user = await ChatUser.query()
				.where('user_id', from_user.id)
				.where('chat_id', chat.id)
				.first()
		if (!chat_user)
		{
			return response.notFound('chat user not found')
		}

		const invite = await RoomInvite.create
		({
			roomId: data.roomId,
			fromUserId: from_user.id,
			toUserId: data.toUserId,
		})

		const message = await Message.create
		({
			'chatId': chat.id, 
			'chatUserId': chat_user.id,
			'message': JSON.stringify({'isInvite': true, 'data': JSON.stringify(invite.serialize())})
		})

		RealtimeService.emit(`chat:${chat.id}`, 'message:new', message.serialize())
		const notification = await Notification.create( {'receiverId': to_user.id,
			'senderId': from_user.id,
			'type': 'invite_request',
			'message': '',
			'requestId': invite.id} )
		RealtimeService.emit(`user:${notification.receiverId}`, `notification:new`, notification.serialize())
	
		return response.created(invite)
	}
  
	async update({ auth, params, request, response }: HttpContext)
	{
		const user = auth.user!

		const invite = await RoomInvite.query()
			.where('id', params.id)
			.where((query) =>
			{
				query
					.where('fromUserId', user.id)
					.orWhere('toUserId', user.id)
			})
			.first()

		if (!invite)
			return response.notFound("room invite not found")

		const data = await request.only(['status'])

		if (!['pending', 'accepted', 'declined'].includes(data.status))
			return response.badRequest("invalid invitation status")

		invite.status = data.status
		await invite.save()

		return response.ok(invite)
	}

	async destroy({ auth, params, response }: HttpContext)
	{
		const user = auth.user!

		const invite = await RoomInvite.query()
			.where('id', params.id)
			.where((query) =>
			{
				query
					.where('fromUserId', user.id)
					.orWhere('toUserId', user.id)
			})
			.first()

		if (!invite)
			return response.notFound("room invite not found")

		await invite.delete()

		return response.ok("room invite destroy")
	}

	async me({ auth, response }: HttpContext)
	{
		const user = auth.user!

		const invites = await RoomInvite.query()
			.where('toUserId', user.id)
			.where('status', 'pending')

		return response.ok(invites)
	}
}