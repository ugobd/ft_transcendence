import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import GameRoom from '#models/game_room'
import User from '#models/user'

export default class RoomInvite extends BaseModel
{
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare roomId: number

  @column()
  declare fromUserId: number

  @column()
  declare toUserId: number

  @column()
  declare status: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => GameRoom, { foreignKey: 'roomId' })
  declare room: BelongsTo<typeof GameRoom>

  @belongsTo(() => User, { foreignKey: 'fromUserId' })
  declare fromUser: BelongsTo<typeof User>

  @belongsTo(() => User, { foreignKey: 'toUserId' })
  declare toUser: BelongsTo<typeof User>
}