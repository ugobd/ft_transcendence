import type { HttpContext } from '@adonisjs/core/http'
import type { NextFn } from '@adonisjs/core/types/http'
import hash from '@adonisjs/core/services/hash'
import User from '#models/user'

export default class ApiKeyMiddleware
{
	async handle(ctx: HttpContext, next: NextFn)
	{
		const header = ctx.request.header('X-API-Key')
		if (!header)
		{
			return ctx.response.unauthorized({ message: 'API key required' })
		}

		const [, rest] = header.split('tr_sec_')
		const [prefix, secret] = (rest ?? '').split('.')
		if (!prefix || !secret)
		{
			return ctx.response.unauthorized({ message: 'Invalid API key' })
		}

		const user = await User.findBy('apiKeyPrefix', prefix)
		if (!user || !user.apiKeyHash)
		{
			return ctx.response.unauthorized({ message: 'Invalid API key' })
		}

		const isValid = await hash.verify(user.apiKeyHash, secret)
		if (!isValid)
		{
			return ctx.response.unauthorized({ message: 'Invalid API key' })
		}

		ctx.apiUser = user
		return next()
	}
}