import type { HttpContext } from '@adonisjs/core/http'
import Notification from '#models/notification'
import User from '#models/user'
import RealtimeService from '#services/realtime_service'
import Friend from '#models/friend'

export default class NotificationsController
{
	async index({ auth, response }: HttpContext)
	{
		const user = auth.user!

		const notifications = await Notification.query()
			.where('receiverId', user.id)

		return response.ok(notifications)
	}

	async show({ auth, params, response }: HttpContext)
	{
		const user = auth.user!

		const notification = await Notification.query()
			.where('id', params.id)
			.where('receiverId', user.id)
			.first()

		if (!notification)
			return response.notFound("notification not found")

		return response.ok(notification)
	}

	async store({request, response}: HttpContext)
	{
		const data = await request.only(['receiverId', 'senderId', 'message', 'type'])
		const receiver = await User.find(data.receiverId)

		if (!receiver)
		{
			return response.notFound("user receiver not found")
		}
		if (data.senderId)
		{
			const sender = await User.find(data.senderId)
			if (!sender)
			{
				return response.notFound("user sender not found")
			}
		}
		const notification = await Notification.create(data)
		RealtimeService.emit(`user:${notification.receiverId}`, `notification:new`, notification.serialize())
		
		return response.created(notification)
	}
  
	// async update({ params, request, response }: HttpContext)
	// {
	// 	const notification = await Notification.find(params.id)
	// 	if (!notification)
	// 	{
	// 		return response.notFound("notification not found")
	// 	}
  
	// 	const data = request.only(['receiverId', 'senderId', 'message', 'type'])
	// 	const receiver = await User.find(data.receiverId)

	// 	if (!receiver)
	// 	{
	// 		return response.notFound("user receiver not found")
	// 	}
	// 	if (data.senderId)
	// 	{
	// 		const sender = await User.find(data.senderId)
	// 		if (!sender)
	// 		{
	// 			return response.notFound("user sender not found")
	// 		}
	// 	}

	// 	notification.merge(data)
	// 	await notification.save()
  
	// 	return response.ok(notification)
	// }

	async destroy({ auth, params, response }: HttpContext)
	{
		const user = auth.user!

		const notification = await Notification.query()
			.where('id', params.id)
			.where('receiverId', user.id)
			.first()

		if (!notification)
			return response.notFound("notification not found")

		await notification.delete()

		return response.ok("notification destroy")
	}

	async destroy_invite({auth, response}: HttpContext)
	{
		const user = auth.user!
		const notifs = await Notification.query()
					.where('type', 'invite_request')
					.where('receiver_id', user.id)
		for (let i = 0; i < notifs.length; i++)
		{
			await notifs[i].delete()
		}
		return response.ok("invite notification destroy")
	}

	async destroy_friend({auth, response}: HttpContext)
	{
		const user = auth.user!
		const notifs = await Notification.query()
					.whereIn('request_id', Friend.query().select('id')
											.where('friendId', user.id)
											.whereNot('status', 'pending'))
					.where('type', 'friend_request')
					.where('receiver_id', user.id)
		for (let i = 0; i < notifs.length; i++)
		{
			await notifs[i].delete()
		}
		return response.ok("friend notification destroy")
	}
	
	async me({auth, response}: HttpContext)
	{
		const user = auth.user!
		const notifications = await Notification.query()
										.where('receiverId', user.id)
		
		return response.ok(notifications)
	}
}