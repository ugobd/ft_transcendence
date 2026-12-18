<script setup>
import { API_URL } from '@/api'
import { ref, onMounted } from 'vue'
import router from '@/router'
import { getAvatarUrl } from '@/utils/avatar'

const username = ref('')
const wallet = ref(0)
const profilePicture = ref('')

async function profile()
{
	try
	{
		const response_user = await fetch(`${API_URL}/users/me`, 
		{
			method: 'GET',
			credentials: 'include',
		})

		if (!response_user.ok)
		{
			router.push('/login')
			return
		}

		const data = await response_user.json()

		username.value = data.username
		profilePicture.value = getAvatarUrl(data.avatar)

		const response_wallet = await fetch(`${API_URL}/wallets/me`, 
		{
			method: 'GET',
			credentials: 'include',
		})

		if (!response_wallet.ok)
		{
			const errorData = await response_wallet.json()
			throw new Error(errorData.message || 'conexion failed')
		}

		const data2 = await response_wallet.json()
		// console.log('connected', data2)

		wallet.value = data2.balance
	}
	catch (err)
	{
		// console.error('Error:', err)
		// console.error('Error:', err.message)
		// console.error('STACK', err.stack)
		return
	}
}

onMounted(profile)
</script>

<template>
	<div class="profile">
		<router-link to="/profile">
			<div>
				<h2>{{ username }}</h2>
				<p>{{ wallet }} ₳</p>
			</div>
			<div class="pp" :style="{ backgroundImage: `url(${profilePicture})` }"></div>
		</router-link>
	</div>
</template>

<style scoped>
div.profile {
	text-align: right;

	position: fixed;
	right: 8px;
	top: 8px;
}

a {
	text-decoration: none;
	color: white;

	display: flex;
	gap: 10px;
}

div.profile h2 {
	margin: 0;
	font-size: 20px;
}

div.profile p {
	margin: 0;

	color: white;
}

div.pp {
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	width: 50px;
	height: 50px;

    border-radius: 50%;
}
</style>