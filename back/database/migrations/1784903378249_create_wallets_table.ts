import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema
{
	protected tableName = 'wallets'

	async up()
	{
		this.schema.createTable(this.tableName, (table) =>
		{
			table.increments('id')

			table.integer('user_id').unique().notNullable().unsigned()
			.references('id').inTable('users').onDelete('CASCADE')
			table.decimal('balance', 6, 1).notNullable().defaultTo(100)

			table.timestamp('created_at').notNullable().defaultTo(this.now())
			table.timestamp('updated_at').nullable()
		})
	}

	async down()
	{
		this.schema.dropTable(this.tableName)
	}
}