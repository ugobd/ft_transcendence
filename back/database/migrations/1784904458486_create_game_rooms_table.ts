import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema
{
	protected tableName = 'game_rooms'

	async up()
	{
		this.schema.createTable(this.tableName, (table) => 
		{
			table.increments('id')

			table.integer('host_id').notNullable().unsigned()
			.references('id').inTable("users").onDelete('CASCADE')
			table.string('server_name').notNullable().unique()
			table.string('password_hash').nullable()
			table.boolean('visibility').defaultTo(false)
			table.integer('max_players')
			table.enum('carpet', ['red', 'cyan', 'blue', 'green']).notNullable().defaultTo('green')
			table.enum('status', ['waiting', 'betting', 'in_progress', 'finished']).notNullable().defaultTo('waiting')

			table.timestamp('created_at').notNullable().defaultTo(this.now())
			table.timestamp('updated_at').nullable()
		})
	}

	async down()
	{
		this.schema.dropTable(this.tableName)
	}
}