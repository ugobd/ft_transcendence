import type { HttpContext } from '@adonisjs/core/http'
import { SignJWT } from 'jose'
import env from '#start/env'

import ChatUser from '#models/chat_user'
import RoomParticipant from '#models/room_participant'

export default class SocketsController
{
	async ticket({ auth }: HttpContext)
	{
		const user = auth.getUserOrFail()
		const memberships = await ChatUser.query()
			.where('user_id', user.id)

		const participants = await RoomParticipant.query()
		    .where('userId', user.id)

		const rooms =
		[
			`user:${user.id}`,
			...memberships.map((m) => `chat:${m.chatId}`),
			...participants.map((p) => `blackjack:${p.roomId}`),
		]

		const ticket = await new SignJWT({ rooms })
			.setProtectedHeader({ alg: 'HS256' })
			.setSubject(String(user.id))
			.setExpirationTime('60s')
			.sign(new TextEncoder().encode(env.get('SOCKET_SECRET')))

		return { ticket }
	}
}