import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema
{
	protected tableName = 'room_participants'

	async up()
	{
    	this.schema.createTable(this.tableName, (table) =>
		{
    		table.increments('id')

    		table.integer('room_id').notNullable().unsigned()
    		.references('id').inTable('game_rooms').onDelete('CASCADE')
    		table.integer('user_id').notNullable().unsigned()
    		.references('id').inTable('users').onDelete('CASCADE')
    		table.enum('role', ['host', 'guest', 'spectator']).notNullable().defaultTo('spectator')

			table.timestamp('created_at').notNullable().defaultTo(this.now())
    		table.timestamp('updated_at').nullable()
		})
	}

  async down()
  {
    this.schema.dropTable(this.tableName)
  }
}