import { DateTime } from 'luxon'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import { jsonColumn } from './utils/json_column.js'
import Hand from '#models/blackjack_hand'
import type { Card } from '../types/cards.js'

export default class BlackjackRounds extends BaseModel
{
	@column({ isPrimary: true })
	declare id: number

	@column()
	declare roomId: number

	@column(jsonColumn)
	declare dealerCards: Card[] | null

	@column()
	declare status: string

	@column.dateTime()
	declare bettingEndsAt: DateTime | null

	@column.dateTime()
	declare startedAt: DateTime | null

	@column.dateTime({ autoCreate: true })
	declare createdAt: DateTime

	@column.dateTime({ autoCreate: true, autoUpdate: true })
	declare updatedAt: DateTime

	@hasMany(() => Hand, {
		foreignKey: 'roundId'
	})
	declare hands: HasMany<typeof Hand>
}
