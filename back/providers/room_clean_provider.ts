import type { ApplicationService } from '@adonisjs/core/types'
import RoomCleanService from '#services/room_clean_service'

export default class RoomCleanProvider
{
	private timer?: ReturnType<typeof setInterval>

	constructor(protected app: ApplicationService) {}

	async ready()
	{
		const clean = async () =>
		{
			try
			{
				await RoomCleanService.cleanInactiveRooms()
			}
			catch (error)
			{
				console.error('Room clean failed:', error)
			}
		}

		await clean()

		this.timer = setInterval(clean, 60 * 1000)
	}

	async shutdown()
	{
		if (this.timer)
			clearInterval(this.timer)
	}
}