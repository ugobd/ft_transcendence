import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema
{
	protected tableName = 'notifications'

	async up()
	{
		this.schema.createTable(this.tableName, (table) =>
		{
			table.increments('id')

			table.integer('receiver_id').notNullable().unsigned()
			.references('id').inTable('users').onDelete('CASCADE')
			table.integer('sender_id').nullable().unsigned()
			.references('id').inTable('users').onDelete('CASCADE')
			table.string('message').nullable()
			table.enum('type', ['friend_request', 'invite_request', 'message', 'other']).notNullable().defaultTo('other')
			table.integer('request_id').nullable().unsigned()

			table.timestamp('created_at')
			table.timestamp('updated_at')
		})
	}

	async down()
	{
		this.schema.dropTable(this.tableName)
	}
}