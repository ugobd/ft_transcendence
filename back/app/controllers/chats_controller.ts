import type { HttpContext } from '@adonisjs/core/http'
import Chat from '#models/chat'
import ChatUser from '#models/chat_user'
import Friend from '#models/friend'
import RealtimeService from '#services/realtime_service'

export default class ChatsController
{
	async store({ request, auth, response }: HttpContext)
	{
		const user = auth.user!
		const data = await request.only(['userLimit'])

		if (data.userLimit !== undefined && data.userLimit !== null)
		{
			if (!Number.isInteger(data.userLimit) || data.userLimit < 1)
				return response.badRequest({ message: 'Invalid user limit' })
		}

		const chat = await Chat.create({
			userLimit: data.userLimit ?? null,
			numUser: 1
		})

		const chat_user = await ChatUser.create({
			userId: user.id,
			chatId: chat.id
		})

		await RealtimeService.join(chat_user.id, `chat:${chat.id}`)

		return response.created(chat)
	}

	async me({ auth, request, response }: HttpContext)
	{
		const user = auth.user!
		const data = await request.only(['friendId'])

		if (!data.friendId)
			return response.badRequest({ message: 'Friend id is required' })

		if (Number(data.friendId) === user.id)
			return response.badRequest({ message: 'Cannot create a chat with yourself' })

		const friend = await Friend.query()
			.where('status', 'accepted')
			.where((query) =>
			{
				query.where((q) =>
				{
					q.where('userId', user.id)
					q.where('friendId', data.friendId)
				})
				.orWhere((q) =>
				{
					q.where('userId', data.friendId)
					q.where('friendId', user.id)
				})
			})
			.first()

		if (!friend)
			return response.forbidden({ message: 'You are not friends with this user' })

		const chat = await Chat.query()
			.whereIn('id', ChatUser.query()
				.select('chatId')
				.where('userId', user.id))
			.whereIn('id', ChatUser.query()
				.select('chatId')
				.where('userId', data.friendId))
			.where('num_user', 2)
			.first()

		if (!chat)
			return response.notFound('Chat not found')

		return response.ok(chat)
	}
}