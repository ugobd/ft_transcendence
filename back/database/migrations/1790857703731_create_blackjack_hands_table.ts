import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema
{
	protected tableName = 'blackjack_hands'

	async up()
	{
		this.schema.createTable(this.tableName, (table) =>
		{
			table.increments('id')

			table.integer('round_id').notNullable().unsigned()
			.references('id').inTable('blackjack_rounds').onDelete('CASCADE')

			table.integer('hand_number').notNullable().defaultTo(1)

			table.integer('user_id').notNullable().unsigned()
			.references('id').inTable('users').onDelete('CASCADE')

			table.integer('wallet_id').notNullable().unsigned()
			.references('id').inTable('wallets').onDelete('CASCADE')

			table.decimal('bet_amount', 5, 1).nullable()
			table.decimal('payout_amount', 5, 1).nullable()
			table.json('cards').notNullable()

			table.enum('status', ['playing', 'waiting', 'stay', 'bust', 'blackjack']).notNullable().defaultTo('playing')
			table.enum('result', ['win', 'lose', 'draw']).nullable()

			table.timestamp('created_at')
			table.timestamp('updated_at')
		})
	}

	async down()
	{
		this.schema.dropTable(this.tableName)
	}
}