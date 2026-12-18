import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema
{
	protected tableName = 'friends'

	async up()
	{
		this.schema.createTable(this.tableName, (table) =>
		{
			table.increments('id').primary()

			table.integer('user_id').notNullable().unsigned()
			.references('id').inTable('users').onDelete('CASCADE')
			table.integer('friend_id').notNullable().unsigned()
			.references('id').inTable('users').onDelete('CASCADE')
			table.enum('status', ['pending', 'accepted', 'refused']).notNullable().defaultTo('pending')
			table.boolean('block').notNullable().defaultTo(false)

			table.timestamp('created_at').notNullable().defaultTo(this.now())
			table.timestamp('updated_at').nullable()
		})
	}

	async down()
	{
		this.schema.dropTable(this.tableName)
	}
}