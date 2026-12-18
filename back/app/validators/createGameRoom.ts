import vine from '@vinejs/vine'

export const createGameRoomValidator = vine.compile(
	vine.object
	({
		serverName: vine.string().minLength(1).maxLength(15),
		password: vine.string().minLength(8).optional(),
		maxPlayers: vine.number().min(1).max(5),
		visibility: vine.boolean(),
		carpet: vine.string().minLength(1).optional(),
	})
)