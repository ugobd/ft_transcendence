import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import User from '#models/user'
import Transaction from '#models/transaction'

export default class Wallet extends BaseModel
{
	@column({ isPrimary: true })
	declare id: number

	@column()
	declare userId: number

	@column()
	declare balance: number

	@column.dateTime({ autoCreate: true })
	declare createdAt: DateTime

	@column.dateTime({ autoCreate: true, autoUpdate: true })
	declare updatedAt: DateTime

	@belongsTo(() => User)
	declare user: BelongsTo<typeof User>

	@hasMany(() => Transaction)
	declare transactions: HasMany<typeof Transaction>
}