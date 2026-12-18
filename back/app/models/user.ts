import { BaseModel, column, hasOne,} from '@adonisjs/lucid/orm'
import type { HasOne,} from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import Wallet from '#models/wallet'

export default class User extends BaseModel
{
	@column({ isPrimary: true })
	declare id: number

	@column()
	declare username: string

	@column()
	declare email: string

	@column({serializeAs: null})
	declare passwordHash: string

	@column({serializeAs: null})
	declare apiKeyPrefix: string

	@column({serializeAs: null})
	declare apiKeyHash: string

	@column()
	declare language: string

	@column()
	declare avatar: string

	@column.dateTime({ autoCreate: true })
	declare createdAt: DateTime

	@column.dateTime({ autoCreate: true, autoUpdate: true })
	declare updatedAt: DateTime

	@hasOne(() => Wallet)
	declare wallet: HasOne<typeof Wallet>
}