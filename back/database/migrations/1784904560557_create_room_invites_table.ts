import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema
{
	protected tableName = 'room_invites'

	async up()
	{
		this.schema.createTable(this.tableName, (table) =>
		{
			table.increments('id')

			table.integer('room_id').notNullable().unsigned()
			.references('id').inTable('game_rooms').onDelete('CASCADE')
			table.integer('from_user_id').notNullable().unsigned()
			.references('id').inTable('users').onDelete('CASCADE')
			table.integer('to_user_id').notNullable().unsigned()
			.references('id').inTable('users').onDelete('CASCADE')
			table.enum('status', ['pending', 'accepted', 'declined']).notNullable().defaultTo('pending')

			table.timestamp('created_at')
			table.timestamp('updated_at')
		})
	}
	async down()
	{
		this.schema.dropTable(this.tableName)
	}
}