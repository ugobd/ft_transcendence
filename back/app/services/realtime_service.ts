import redis from '@adonisjs/redis/services/main'

export default class RealtimeService
{
	static emit(room: string, event: string, data: unknown)
	{
		return redis.publish('socket:cmd', JSON.stringify({ type: 'emit', room, event, data }))
	}

	static join(userId: number, room: string)
	{
		return redis.publish('socket:cmd', JSON.stringify({ type: 'join', userId, room }))
	}

	static leave(userId: number, room: string)
	{
		return redis.publish('socket:cmd', JSON.stringify({ type: 'leave', userId, room }))
	}
}