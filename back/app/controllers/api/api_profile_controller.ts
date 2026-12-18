import type { HttpContext } from '@adonisjs/core/http'
import { apiProfileValidator } from '#validators/api_profile'

export default class ApiProfileController
{
	async show({ apiUser, response }: HttpContext)
	{
		return response.ok
		({
			id: apiUser!.id,
			username: apiUser!.username,
		})
	}

	async update({ apiUser, request, response }: HttpContext)
	{
		const user = apiUser!
		const data = await request.validateUsing(apiProfileValidator)
		user.merge(data)
		await user.save()

		return response.ok
		({
			id: user.id,
			username: user.username,
			email: user.email,
			avatar: user.avatar,
		})
	}
}