import type { HttpContext } from '@adonisjs/core/http'
import Wallet from '#models/wallet'

export default class WalletsController
{
	async index({response}: HttpContext)
	{
		const wallet = await Wallet.all()

		return response.ok(wallet)
	}

	async show({params, response}: HttpContext)
	{
		const wallet = await Wallet.find(params.id)
		if (!wallet)
		{
	  		return response.notFound("wallet not found")
		}
		return response.ok(wallet)
	}

	async store({request, response}: HttpContext)
	{
		const data = await request.only(['balance'])
	 	const wallet = await Wallet.create(data)
	
	 	return response.created(wallet)
	}
  
	async update({ params, request, response }: HttpContext)
    {
      const wallet = await Wallet.find(params.id)
      if (!wallet)
      {
        return response.notFound("wallet not found")
      }
  
      const data = request.only(['balance'])
      wallet.merge(data)
      await wallet.save()
  
      return response.ok(wallet)
    }

	async destroy({params, response}: HttpContext)
	{
		const wallet = await Wallet.find(params.id)

		if (!wallet)
		{
			return response.notFound("wallet not found")
		}
		await wallet.delete()

		return response.ok("wallet destroy")
	}

	async me({ auth, response }: HttpContext)
	{
        const user = auth.user!
        const wallet = await Wallet.query().where('userId', user.id).first()
  
     	return response.ok(wallet)
    }
}