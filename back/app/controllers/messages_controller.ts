import type { HttpContext } from '@adonisjs/core/http'
import Chat from '#models/chat'
import ChatUser from '#models/chat_user'
import Message from '#models/message'
import Notification from '#models/notification'
import User from '#models/user'
import RealtimeService from '#services/realtime_service'
import Friend from '#models/friend'

export default class MessagesController
{
	async store({ request, auth, response }: HttpContext)
	{
		const data = await request.only(['chatUserId', 'chatId', 'message'])
		const user = auth.user!

		if (!data.chatUserId)
			return response.badRequest({ message: 'Chat user id is required' })

		if (!data.chatId)
			return response.badRequest({ message: 'Chat id is required' })

		if (typeof data.message !== 'string' || data.message.length === 0)
			return response.badRequest({ message: 'Message is required' })

		const chat = await Chat.find(data.chatId)

		if (!chat)
			return response.notFound('Chat not found')

		const user_chat = await ChatUser.find(data.chatUserId)

		if (!user_chat)
			return response.notFound('Chat User not found')

		if (user_chat.chatId !== chat.id)
			return response.forbidden('User is not connected to this chat')

		if (user_chat.userId !== user.id)
			return response.forbidden('Chat user does not belong to you')

		if (chat.numUser === 2)
		{
			const otherChatUser = await ChatUser.query()
				.where('chatId', chat.id)
				.whereNot('userId', user.id)
				.first()

			if (otherChatUser)
			{
				const blocked = await Friend.query()
					.where('block', true)
					.where((query) =>
					{
						query.where((q) =>
						{
							q.where('userId', user.id)
							q.where('friendId', otherChatUser.userId)
						})
						.orWhere((q) =>
						{
							q.where('userId', otherChatUser.userId)
							q.where('friendId', user.id)
						})
					})
					.first()

				if (blocked)
				{
					return response.forbidden({
						code: 'USER_BLOCKED',
						message: 'Messages are blocked between these users'
					})
				}
			}
		}

		const message = await Message.create({
			chatUserId: user_chat.id,
			chatId: chat.id,
			message: JSON.stringify({
				isInvite: false,
				data: data.message
			})
		})

		await RealtimeService.emit(
			`chat:${message.chatId}`,
			'message:new',
			message.serialize()
		)

		const users = await User.query()
			.whereIn('id', ChatUser.query()
				.select('userId')
				.where('chatId', chat.id))

		for (let i = 0; i < users.length; i++)
		{
			if (users[i].id !== user.id)
			{
				const notification = await Notification.create({
					receiverId: users[i].id,
					senderId: user.id,
					type: 'message',
					message: '',
					requestId: message.id
				})

				RealtimeService.emit(
					`user:${notification.receiverId}`,
					'notification:new',
					notification.serialize()
				)
			}
		}

		return response.created(message)
	}

	async me({ auth, request, response }: HttpContext)
	{
		const user = auth.user!
		const data = await request.only(['chatId'])

		if (!data.chatId)
			return response.badRequest({ message: 'Chat id is required' })

		const chat_user = await ChatUser.query()
			.where('userId', user.id)
			.where('chatId', data.chatId)
			.first()

		if (!chat_user)
			return response.notFound(`User of chat ${data.chatId} not found`)

		const messages = await Message.query()
			.where('chatUserId', chat_user.id)

		return response.ok(messages)
	}

	async chat({ auth, request, response }: HttpContext)
	{
		const user = auth.user!
		const data = await request.only(['chatId'])

		if (!data.chatId)
			return response.badRequest({ message: 'Chat id is required' })

		const chat_user = await ChatUser.query()
			.where('userId', user.id)
			.where('chatId', data.chatId)
			.first()

		if (!chat_user)
			return response.forbidden({ message: 'You are not a member of this chat' })

		const messages = await Message.query()
			.where('chatId', data.chatId)

		const notifs = await Notification.query()
			.whereIn('request_id', Message.query()
				.select('id')
				.where('chat_id', data.chatId))
			.where('receiver_id', user.id)

		for (let i = 0; i < notifs.length; i++)
		{
			await notifs[i].delete()
		}

		return response.ok(messages)
	}
}