import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema
{
	protected tableName = 'users'

	async up()
	{
		this.schema.createTable(this.tableName, (table) =>
		{
			table.increments('id')

			table.string('username').unique().notNullable()
			table.string('email').unique().notNullable()
			table.string('password_hash').notNullable()
			table.string('api_key_prefix').nullable().unique()
			table.string('api_key_hash').nullable()

			table.enum('language', ['en', 'fr', 'es']).notNullable().defaultTo('en')
			table.string('avatar').defaultTo('../images/cards/Spades/Ace_of_Spades.png')

			table.timestamp('created_at').notNullable().defaultTo(this.now())
			table.timestamp('updated_at').nullable()
		})
	}

	async down()
	{
		this.schema.dropTable(this.tableName)
	}
}