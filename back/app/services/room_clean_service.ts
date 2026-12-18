import { DateTime } from 'luxon'
import GameRoom from '#models/game_room'
import RoomParticipant from '#models/room_participant'

export default class RoomCleanupService
{
    static async cleanInactiveRooms()
    {
        const limit = DateTime.now().minus({ minutes: 2 }).toSQL()

        const inactiveRooms = await GameRoom.query()
            .whereIn('status', ['waiting', 'finished'])
            .where('updatedAt', '<', limit)

        for (const room of inactiveRooms)
        {
            await RoomParticipant.query()
                .where('roomId', room.id)
                .delete()

            await room.delete()

            console.log(`Inactive room ${room.id} deleted`)
        }
    }
}