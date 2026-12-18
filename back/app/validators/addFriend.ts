import vine from '@vinejs/vine'

export const addFriendValidator = vine.compile(
	vine.object
	({
		friendId: vine.number().positive(),
	})
)