import { BaseModel, column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import Wallet from '#models/wallet'

export default class Transaction extends BaseModel
{
	@column({ isPrimary: true })
	declare id: number

	@column()
	declare walletId: number

	@column()
	declare relatedWalletId: number | null

	@column()
	declare amount: number

	@column()
	declare type: string

	@column.dateTime({ autoCreate: true })
	declare createdAt: DateTime

	@column.dateTime({ autoCreate: true, autoUpdate: true })
	declare updatedAt: DateTime

	@belongsTo(() => Wallet, { foreignKey: 'walletId' })
	declare wallet: BelongsTo<typeof Wallet>

	@belongsTo(() => Wallet, { foreignKey: 'relatedWalletId' })
	declare relatedWallet: BelongsTo<typeof Wallet>
}