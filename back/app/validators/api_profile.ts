import vine from '@vinejs/vine'

export const apiProfileValidator = vine.compile(
	vine.object
	({
		username: vine.string().minLength(1).maxLength(15).optional(),
		email: vine.string().email().optional(),
		avatar: vine.string().optional(),
	})
)