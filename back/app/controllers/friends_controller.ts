import type { HttpContext } from '@adonisjs/core/http'
import Friend from '#models/friend'
import User from '#models/user'
import Notification from '#models/notification'
import { SearchFriendsValidator } from '#validators/friend'
import { addFriendValidator } from '#validators/addFriend'
import Chat from '#models/chat'
import ChatUser from '#models/chat_user'
import RealtimeService from '#services/realtime_service'
import Message from '#models/message'

export default class FriendsController
{
	async store({ auth, request, response }: HttpContext)
	{
		const { friendId } = await request.validateUsing(addFriendValidator)
		const user = auth.user!

		if (friendId === user.id)
			return response.badRequest({ message: 'Cannot add yourself' })

		const user_friend = await User.find(friendId)

		if (!user_friend)
			return response.notFound('User not found')

		const existing = await Friend.query()
			.whereNot('status', 'refused')
			.where((query) =>
			{
				query.where((q) =>
				{
					q.where('userId', user.id)
					q.where('friendId', friendId)
				})
				.orWhere((q) =>
				{
					q.where('userId', friendId)
					q.where('friendId', user.id)
				})
			})
			.first()

		if (existing)
			return response.conflict({ message: 'Friend request already exists' })

		const friend = await Friend.create({
			userId: user.id,
			friendId: user_friend.id,
			status: 'pending'
		})

		const notification = await Notification.create({
			receiverId: user_friend.id,
			senderId: user.id,
			type: 'friend_request',
			message: '',
			requestId: friend.id
		})

		RealtimeService.emit(
			`user:${notification.receiverId}`,
			'notification:new',
			notification.serialize()
		)

		return response.created(friend)
	}

	async destroy({ auth, params, response }: HttpContext)
	{
		const user = auth.user!
		const friend = await Friend.find(params.id)

		if (!friend)
			return response.notFound('Friend not found')

		if (friend.userId !== user.id && friend.friendId !== user.id)
			return response.forbidden({ message: 'Not your friendship' })

		const other_friend = await Friend.query()
			.where('userId', friend.friendId)
			.where('friendId', friend.userId)
			.where('status', 'accepted')
			.first()

		if (other_friend)
		{
			const friend_chat = await Chat.query()
				.whereIn('id', ChatUser.query()
					.select('chatId')
					.where('userId', user.id))
				.whereIn('id', ChatUser.query()
					.select('chatId')
					.where('userId', other_friend.userId))
				.where('num_user', 2)
				.first()

			if (friend_chat)
			{
				const chat_users = await ChatUser.query()
					.where('chatId', friend_chat.id)

				for (let i = 0; i < chat_users.length; i++)
				{
					await RealtimeService.leave(
						chat_users[i].id,
						`chat:${friend_chat.id}`
					)

					await chat_users[i].delete()
				}
				await Notification.query()
						.whereIn('requestId', Message.query().select('id')
									.where('chatId', friend_chat.id))
						.where('type', 'message')
						.delete()
				await friend_chat.delete()
			}

			await other_friend.delete()
		}

		await Notification.query()
			.where('requestId', friend.id)
			.where('type', 'friend_request')
			.delete()

		await friend.delete()

		return response.ok('Friend destroy')
	}

	async me({ auth, response }: HttpContext)
	{
		const user = auth.user!

		const friends = await Friend.query()
			.where('userId', user.id)
			.where('status', 'accepted')

		return response.ok(friends)
	}

	async search_friends({ auth, request, response }: HttpContext)
	{
		const { username } = await request.validateUsing(SearchFriendsValidator)
		const me = auth.user!

		const users = await User.query()
			.where('username', 'ilike', `%${username}%`)
			.whereNot('id', me.id)
			.select('id', 'username', 'avatar')

		return response.ok(users)
	}

	async toggleBlock({ auth, params, request, response }: HttpContext)
	{
		const user = auth.user!
		const data = await request.only(['block'])

		if (typeof data.block !== 'boolean')
			return response.badRequest({ message: 'Invalid block value' })

		const friend = await Friend.query()
			.where('id', params.id)
			.where('userId', user.id)
			.where('status', 'accepted')
			.first()

		if (!friend)
			return response.notFound({ message: 'Friendship not found' })

		friend.block = data.block
		await friend.save()

		return response.ok({ block: friend.block })
	}
}