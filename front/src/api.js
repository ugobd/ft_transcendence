import { io } from 'socket.io-client'
import { onMounted, onBeforeUnmount } from 'vue'

export const API_URL = `${window.location.origin}/backend`

export function useSocketEvent(event, handler)
{
	const safe = (...args) => {
		try { handler(...args) }
		catch (e) { console.error(`socket handler "${event}" failed:`, e) }
	}

	onMounted(() => {
		SOCKET.on(event, safe)
		if (!SOCKET.active)
			SOCKET.connect()
	})

	onBeforeUnmount(() => {
		SOCKET.off(event, safe)
	})
}

export const SOCKET = io(window.location.origin,
{
	transports: ['websocket'],
	auth: async (cb) => {
		const res = await fetch(`${API_URL}/socket/ticket`,
		{
			method: 'POST',
			credentials: 'include',
		})
		const { ticket } = await res.json()
		cb({ ticket })
	},
})