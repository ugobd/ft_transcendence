import type { HttpContext } from '@adonisjs/core/http'
import Friend from '#models/friend'
import Chat from '#models/chat'
import ChatUser from '#models/chat_user'
import RealtimeService from '#services/realtime_service'
import Notification from '#models/notification'

export default class FriendRequestController
{
	async store({ auth, request, response }: HttpContext)
	{
		const user = auth.user!
		const data = await request.only(['requestId', 'status'])

		if (!['accepted', 'refused'].includes(data.status))
			return response.badRequest({ message: 'Invalid friendship status' })

		const friend_request = await Friend.find(data.requestId)

		if (!friend_request)
			return response.notFound({ message: 'Friend request not found' })

		if (friend_request.friendId !== user.id)
			return response.forbidden({ message: 'This request is not yours' })

		if (friend_request.status !== 'pending')
		{
			return response.notAcceptable({
				message: 'Request already ' + friend_request.status
			})
		}

		friend_request.status = data.status
		await friend_request.save()

		const notif = await Notification.query()
			.where('requestId', friend_request.id)
			.where('receiverId', user.id)
			.first()

		await notif?.delete()

		if (data.status === 'accepted')
		{
			await Friend.create({
				userId: friend_request.friendId,
				friendId: friend_request.userId,
				status: 'accepted'
			})

			const chat = await Chat.create({
				userLimit: 2,
				numUser: 2
			})

			const chat_user = await ChatUser.create({
				userId: friend_request.userId,
				chatId: chat.id
			})

			const chat_friend = await ChatUser.create({
				userId: friend_request.friendId,
				chatId: chat.id
			})

			await RealtimeService.join(chat_user.id, `chat:${chat.id}`)
			await RealtimeService.join(chat_friend.id, `chat:${chat.id}`)
		}

		return response.ok(data.status)
	}

	async me({ auth, response }: HttpContext)
	{
		const user = auth.user!

		const friends = await Friend.query()
			.where('friendId', user.id)
			.where('status', 'pending')

		return response.ok(friends)
	}
}