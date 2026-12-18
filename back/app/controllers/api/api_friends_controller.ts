import type { HttpContext } from '@adonisjs/core/http'
import Friend from '#models/friend'

export default class ApiFriendsController
{
	async index({ apiUser, response }: HttpContext)
	{
		const user = apiUser!

		const rows = await Friend.query()
			.where('status', 'accepted')
			.where((q) => q.where('userId', user.id).orWhere('friendId', user.id))
			.preload('user', (u) => u.select('id', 'username'))
			.preload('friend', (f) => f.select('id', 'username'))

		return response.ok(rows.map((row) => {
			const other = row.userId === user.id ? row.friend : row.user
			return { friendshipId: row.id, id: other.id, username: other.username }
		}))
	}

	async destroy({ apiUser, params, response }: HttpContext)
	{
		const user = apiUser!

		const row = await Friend.query()
			.where('id', params.id)
			.where((q) => q.where('userId', user.id).orWhere('friendId', user.id))
			.first()

		if (!row)
			return response.notFound({ message: 'friendship not found' })

		await row.delete()
		return response.noContent()
	}
}