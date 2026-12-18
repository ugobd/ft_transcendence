import vine from '@vinejs/vine'

export const SearchFriendsValidator = vine.compile(
	vine.object
	({
		username: vine.string().minLength(1).maxLength(15),
	})
)