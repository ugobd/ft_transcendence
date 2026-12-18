import { createRouter, createWebHistory } from 'vue-router'
import { API_URL } from '@/api'

import home from '../pages/Home.vue'
import black_jack from '../pages/black_jack.vue'
import black_jack_game from '../pages/black_jack_game.vue'
import friends from '../pages/friends.vue'
import chats from '../pages/chats.vue'
import profile from '../pages/profile.vue'
import login from '../pages/login.vue'
import privacy from '../pages/privacy.vue'
import terms from '../pages/terms.vue'

const router = createRouter({
	history: createWebHistory(),

	routes: [
		{ path: '/', component: home },
		{ path: '/black_jack', component: black_jack },
		{ path: '/black_jack_game/:id', name: 'black_jack_game', component: black_jack_game },
		{ path: '/friends', component: friends },
		{ path: '/chats', component: chats },
		{ path: '/profile', component: profile },
		{ path: '/users_profile/:id', component: () => import('@/pages/users_profile.vue') },

		{ path: '/login', component: login, meta: { public: true } },
		{ path: '/privacy', component: privacy, meta: { public: true } },
		{ path: '/terms', component: terms, meta: { public: true } },

		{ path: '/:pathMatch(.*)*', redirect: '/' },
	]
})

async function isAuthenticated()
{
	try
	{
		const response = await fetch(`${API_URL}/session`, { credentials: 'include' })

		if (!response.ok)
			return false

		const data = await response.json()
		return data.authenticated === true
	}
	catch
	{
		return false
	}
}

router.beforeEach(async (to) =>
{
	const authenticated = await isAuthenticated()

	if (!to.meta.public && !authenticated)
		return '/login'

	if (to.path === '/login' && authenticated)
		return '/'
})

export default router