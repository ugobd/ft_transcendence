import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema
{
	protected tableName = 'transactions'

	async up()
	{
		this.schema.createTable(this.tableName, (table) =>
		{
			table.increments('id')

			table.integer('wallet_id').notNullable().unsigned()
			.references('id').inTable('wallets').onDelete('CASCADE')
			table.integer('related_wallet_id').unsigned()
			.references('id').inTable('wallets').onDelete('CASCADE')
			table.decimal('amount', 5, 1).notNullable()
			table.enum('type', ['bet', 'payout']).notNullable()

			table.timestamp('created_at').notNullable().defaultTo(this.now())
			table.timestamp('updated_at').nullable()
		})
	}

	async down()
	{
		this.schema.dropTable(this.tableName)
	}
}