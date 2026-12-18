import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import User from '#models/user'

export default class Friend extends BaseModel
{
    @column({ isPrimary: true })
    declare id: number

    @column()
    declare userId: number

    @column()
    declare friendId: number

    @column()
    declare status: string

    @column()
    declare block: boolean

    @column.dateTime({ autoCreate: true })
    declare createdAt: DateTime

    @column.dateTime({ autoCreate: true, autoUpdate: true })
    declare updatedAt: DateTime

    @belongsTo(() => User, { foreignKey: 'userId' })
    declare user: BelongsTo<typeof User>

    @belongsTo(() => User, { foreignKey: 'friendId' })
    declare friend: BelongsTo<typeof User>
}