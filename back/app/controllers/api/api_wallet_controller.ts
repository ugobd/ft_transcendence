import type { HttpContext } from '@adonisjs/core/http'
import Wallet from '#models/wallet'

export default class ApiFriendsController
{
	async show({ apiUser, response }: HttpContext)
	{
		const wallet = await Wallet.query()
			.where('userId', apiUser!.id)
			.first()

		if (!wallet) {
			return response.notFound({message: 'Wallet not found'})
		}

		return response.ok({balance: wallet.balance})
	}
}