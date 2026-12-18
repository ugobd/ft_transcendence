import { BaseModel, column, belongsTo, } from '@adonisjs/lucid/orm'
import type { BelongsTo, } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import { jsonColumn } from './utils/json_column.js'
import Round from '#models/blackjack_round'
import User from '#models/user'
import type { Card } from '../types/cards.js'

export default class blackjackHands extends BaseModel
{
	@column({ isPrimary: true })
	declare id: number

	@column()
	declare roundId: number

	@column()
	declare userId: number

	@column()
	declare walletId: number

	@column()
	declare betAmount: number

	@column()
	declare payoutAmount: number

	@column()
	declare handNumber: number

	@column(jsonColumn)
	declare cards: Card[] | null

	@column()
	declare status: string

	@column()
	declare result: string

	@column.dateTime({ autoCreate: true })
	declare createdAt: DateTime

	@column.dateTime({ autoCreate: true, autoUpdate: true })
	declare updatedAt: DateTime

	@belongsTo(() => Round, {
		foreignKey: 'roundId'
	})
	declare round: BelongsTo<typeof Round>
	
	@belongsTo(() => User)
	declare user: BelongsTo<typeof User>
}