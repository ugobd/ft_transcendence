	import { BaseSchema } from '@adonisjs/lucid/schema'

	export default class extends BaseSchema
	{
		protected tableName = 'chat_users'

		async up()
		{
			this.schema.createTable(this.tableName, (table) =>
			{
				table.increments('id')

				table.integer('user_id').notNullable().unsigned()
					.references('id').inTable('users').onDelete('CASCADE')
				table.integer('chat_id').notNullable().unsigned()
					.references('id').inTable('chats').onDelete('CASCADE')

				table.unique(['user_id', 'chat_id'])

				table.timestamp('created_at')
				table.timestamp('updated_at')
			})
		}

		async down()
		{
			this.schema.dropTable(this.tableName)
		}
	}