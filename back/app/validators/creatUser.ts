import vine from '@vinejs/vine'

export const createUserValidator = vine.compile(
	vine.object
	({
		username: vine.string().minLength(1).maxLength(15),
		email: vine.string().email(),
		password: vine.string().minLength(8),
	})
)