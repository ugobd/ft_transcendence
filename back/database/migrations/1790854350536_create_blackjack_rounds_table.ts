import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema
{
	protected tableName = 'blackjack_rounds'

	async up()
	{
		this.schema.createTable(this.tableName, (table) =>
		{
			table.increments('id')

			table.integer('room_id').notNullable().unsigned()
			.references('id').inTable('game_rooms').onDelete('CASCADE')
	
			table.json('dealer_cards').notNullable()

			table.enum('status', ['waiting', 'betting', 'in_progress', 'finished']).notNullable().defaultTo('waiting')

			table.timestamp('betting_ends_at').nullable()
			table.timestamp('started_at').nullable()

			table.timestamp('created_at')
			table.timestamp('updated_at')
		})
	}

	async down()
	{
		this.schema.dropTable(this.tableName)
	}
}