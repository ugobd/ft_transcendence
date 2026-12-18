import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema
{
	protected tableName = 'chats'

	async up()
	{
		this.schema.createTable(this.tableName, (table) =>
		{
			table.increments('id')

			table.integer('user_limit').nullable().unsigned()
			table.integer('num_user').notNullable().unsigned()

			table.timestamp('created_at')
			table.timestamp('updated_at')
		})
	}

	async down()
	{
		this.schema.dropTable(this.tableName)
	}
}