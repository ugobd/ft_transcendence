import vine from '@vinejs/vine'

export const changeUserValidator = vine.compile(
	vine.object
	({
		username: vine.string().minLength(1).maxLength(15).optional(),
		email: vine.string().email().optional(),
		avatar: vine.string().minLength(1).optional(),
		oldPassword: vine.string().optional(),
		password: vine.string().minLength(8).optional(),
		language: vine.string().maxLength(2).minLength(2).optional(),
	})
)