import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import User from '#models/user'
import RoomParticipant from '#models/room_participant'

export default class GameRoom extends BaseModel
{
	@column({ isPrimary: true })
	declare id: number

	@column()
	declare hostId: number

	@column()
	declare serverName: string

	@column({serializeAs: null})
	declare passwordHash: string | null

	@column()
	declare visibility: boolean

	@column()
	declare maxPlayers: number

	@column()
	declare carpet: string

	@column()
	declare status: string

	@column.dateTime({ autoCreate: true })
	declare createdAt: DateTime

	@column.dateTime({ autoCreate: true, autoUpdate: true })
	declare updatedAt: DateTime

	@belongsTo(() => User, { foreignKey: 'hostId' })
	declare host: BelongsTo<typeof User>

	@hasMany(() => RoomParticipant, { foreignKey: 'roomId' })
	declare participants: HasMany<typeof RoomParticipant>
}