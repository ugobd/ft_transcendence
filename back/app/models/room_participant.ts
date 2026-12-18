import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import GameRoom from '#models/game_room'
import User from '#models/user'

export default class RoomParticipant extends BaseModel
{
	@column({ isPrimary: true })
	declare id: number

	@column()
	declare roomId: number

	@column()
	declare userId: number

	@column()
	declare role: string

	@column.dateTime({ autoCreate: true })
	declare createdAt: DateTime

	@column.dateTime({ autoCreate: true, autoUpdate: true })
	declare updatedAt: DateTime

	@belongsTo(() => GameRoom, { foreignKey: 'roomId' })
	declare room: BelongsTo<typeof GameRoom>

	@belongsTo(() => User)
	declare user: BelongsTo<typeof User>
}