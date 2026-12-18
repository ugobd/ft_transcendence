import type { HttpContext } from '@adonisjs/core/http'

import Chat from '#models/chat'
import ChatUser from '#models/chat_user'
import Friend from '#models/friend'

import RealtimeService from '#services/realtime_service'

export default class ChatUsersController
{
	async store({ request, auth, response }: HttpContext)
	{
		const user = auth.user!
		const data = await request.only(['chatId'])

		if (!data.chatId)
			return response.badRequest({ message: 'Chat id is required' })

		const chat = await Chat.find(data.chatId)

		if (!chat)
			return response.notFound('Chat not found')

		const alreadyJoined = await ChatUser.query()
			.where('userId', user.id)
			.where('chatId', chat.id)
			.first()

		if (alreadyJoined)
			return response.conflict({ message: 'Already joined this chat' })

		const participants = await ChatUser.query()
			.where('chatId', chat.id)

		if (participants.length !== 1)
			return response.forbidden({ message: 'Invalid chat participants' })

		const otherUserId = participants[0].userId

		const friendship = await Friend.query()
			.where('userId', user.id)
			.where('friendId', otherUserId)
			.where('status', 'accepted')
			.first()

		const reverseFriendship = await Friend.query()
			.where('userId', otherUserId)
			.where('friendId', user.id)
			.where('status', 'accepted')
			.first()

		if (!friendship && !reverseFriendship)
			return response.forbidden({ message: 'You are not friends with this user' })

		if (chat.userLimit && chat.numUser >= chat.userLimit)
			return response.forbidden('Chat user limit reached')

		const chat_user = await ChatUser.create({
			userId: user.id,
			chatId: chat.id
		})

		chat.numUser += 1
		await chat.save()

		await RealtimeService.join(chat_user.id, `chat:${chat.id}`)

		return response.created(chat_user)
	}

	async me({ auth, request, response }: HttpContext)
	{
		const user = auth.user!
		const data = await request.only(['chatId'])

		if (!data.chatId)
			return response.badRequest({ message: 'Chat id is required' })

		const chat = await Chat.find(data.chatId)

		if (!chat)
			return response.notFound('Chat not found')

		const chat_user = await ChatUser.query()
			.where('userId', user.id)
			.where('chatId', chat.id)
			.first()

		return response.ok(chat_user)
	}
}