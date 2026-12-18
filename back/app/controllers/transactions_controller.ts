import type { HttpContext } from '@adonisjs/core/http'
import Transaction from '#models/transaction'

export default class TransactionsController
{
	async index({ request, response }: HttpContext)
	{
		const walletId = request.qs().walletId
		if (!walletId)
		{
			return response.badRequest("walletId requis")
		}

		const transactions = await Transaction.query().where('walletId', walletId)

		return response.ok(transactions)
	}

	async show({ params, response }: HttpContext)
	{
		const transaction = await Transaction.find(params.id)
		if (!transaction)
		{
			return response.notFound("Transaction introuvable")
		}
		return response.ok(transaction)
	}
}