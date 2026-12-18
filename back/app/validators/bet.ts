import vine from '@vinejs/vine'

export const betValidator = vine.compile(
	vine.object
	({
		bet: vine.number().withoutDecimals().min(0).max(5000),
	})
)