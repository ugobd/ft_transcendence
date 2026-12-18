<script setup>
import { API_URL } from '@/api'
import Side_nav from '@/pages/components/Side_nav.vue'
import Username from '@/pages/components/User.vue'

import { ref, onMounted } from 'vue'
import { getAvatarUrl } from '@/utils/avatar.js'
import router from '@/router'

const userList = ref([])
const friendList = ref([])
const invitationList = ref([])

async function get_invite()
{
	const response = await fetch(`${API_URL}/invite/me`,
	{
		method: 'GET',
		credentials: 'include',
	})
	const users_response = await fetch(`${API_URL}/users`,
	{
		method: 'GET',
		credentials: 'include',
	})
	const destroy_response = await fetch(`${API_URL}/notification/invite`,
	{
		method: 'DELETE',
		credentials: 'include',
	})
	if (!response.ok)
	{
		throw new Error(response.status)
	}
	if (!users_response.ok)
	{
		throw new Error(users_response.status)//in({auth, response, request})
	}
	if (!destroy_response.ok)
	{
		throw new Error(destroy_response.status)
	}
	const invites = await response.json()
	const users = await users_response.json()

	for (let i = 0; i < users.length; i++)
	{
		for (let j = 0; j < invites.length; j++)
		{
			if (users[i].id === invites[j].fromUserId)
			{
				invitationList.value.push
				([
					invites[j].id,
					users[i].username,
					false,
					getAvatarUrl(users[i].avatar),
					users[i].id,
					invites[j].roomId,
				])
			}
		}
	}
}

async function get_friends()
{
	const response = await fetch(`${API_URL}/friends/me`, 
	{
		method: 'GET',
		credentials: 'include',
	})
	const users_response = await fetch(`${API_URL}/users`,
	{
		method: 'GET',
		credentials: 'include',
	})
	const request_response = await fetch(`${API_URL}/friends_request/me`,
	{
		method: 'GET',
		credentials: 'include',
	})
	const destroy_response = await fetch(`${API_URL}/notification/friend`,
	{
		method: 'DELETE',
		credentials: 'include',
	})
	if (!response.ok)
	{
		throw new Error(response.status)
	}
	if (!users_response.ok)
	{
		throw new Error(users_response.status)
	}
	if (!request_response.ok)
	{
		throw new Error(request_response.status)
	}
	if (!destroy_response.ok)
	{
		throw new Error(destroy_response.status)
	}
	const friends = await response.json()
	const users = await users_response.json()
	const requests = await request_response.json()

	for (let i = 0; i < users.length; i++)
	{
		for (let j = 0; j < friends.length; j++)
		{
			if (users[i].id === friends[j].friendId)
			{
				friendList.value.push
				([
					users[i].username,
					friends[j].id,
					false,
					getAvatarUrl(users[i].avatar),
					users[i].id
				])
			}
		}
		for (let j = 0; j < requests.length; j++)
		{
			if (users[i].id === requests[j].userId)
			{
				invitationList.value.push
				([
					requests[j].id,
					users[i].username,
					true,
					getAvatarUrl(users[i].avatar),
					users[i].id
				])
			}
		}
	}
}

onMounted(get_friends)
onMounted(get_invite)


const username = ref('')

async function search_friends()
{
	const response = await fetch(`${API_URL}/friends/search?username=${encodeURIComponent(username.value)}`,
		{
			method: 'GET',
			credentials: 'include',
		}
	)

	if (!response.ok)
	{
		const errorData = await response.json()
		console.error(errorData)
		return
	}

	const users = await response.json()

	console.log(users.map(user => ({
		username: user.username,
		avatar: user.avatar
})))

	userList.value = users.map(user =>
	({
			...user,
			avatarUrl: getAvatarUrl(user.avatar)
	}))
}

async function add_friend(friend)
{
	const response = await fetch(`${API_URL}/friends`,
	{
		method: 'POST',
		credentials: 'include',
		headers:
		{
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(
		{
			'friendId': friend.id
		})
	})
	if (!response.ok)
	{
		const errorData = await response.json()
		console.error(errorData)
		return
	}
	location.reload()
}

async function delete_friends(friend)
{
	
	const response = await fetch(`${API_URL}/friends/${friend[1]}`,
	{
		method: 'DELETE',
		credentials: 'include',
	})
	if (!response.ok)
	{
		const errorData = await response.json()
		console.error(errorData)
		return
	}
	location.reload()
}

async function accept(invitation)
{
	const response = await fetch(`${API_URL}/friends_request`, 
	{
		method: 'POST',
		credentials: 'include',
		headers:
		{
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(
		{
			'requestId' : invitation[0],
			'status' : 'accepted'
		})
	})
	if (!response.ok)
	{
		throw new Error(response.status)
	}
	location.reload()
}


async function join(invitation)
{
    const roomId = invitation[5]

    const room_response = await fetch(`${API_URL}/rooms/${roomId}`,
    {
        method: 'GET',
        credentials: 'include'
    })

    if (!room_response.ok)
    {
        console.error('Room not found')
        return
    }

    const join_response = await fetch(`${API_URL}/rooms/${roomId}/join`,
    {
        method: 'POST',
        credentials: 'include',
        headers:
        {
            'Content-Type': 'application/json'
        },
    })

    if (!join_response.ok)
    {
        const errorData = await join_response.json()
        console.error('Room join failed:', errorData)
        return
    }

    await router.push({
        name: 'black_jack_game',
        params: { id: roomId }
    })
}


async function refuse_invite(invitation)
{
	const response = await fetch(`${API_URL}/invite_request`, 
	{
		method: 'POST', 
		credentials: 'include',
		headers:
		{
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(
		{
			'requestId' : invitation[0],
			'status' : 'declined'
		})
	})
	if (!response.ok)
	{
		throw new Error(response.status)
	}
	location.reload()
}

async function refuse_friends_request(invitation)
{
	const response = await fetch(`${API_URL}/friends_request`, 
	{
		method: 'POST', 
		credentials: 'include',
		headers:
		{
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(
		{
			'requestId' : invitation[0],
			'status' : 'refused'
		})
	})
	if (!response.ok)
	{
		throw new Error(response.status)
	}
	location.reload()
}

</script>

<template>
	<Side_nav/>
	<Username/>
	
	<header>
		<h1>{{ $t('friends.title') }}</h1>
		<p>{{ $t('friends.subtitle') }}</p>
	</header>

	<main>
		<div class="container">
			<div class="container_friend_list">
				<h2>{{ $t('friends.friendsList') }}</h2>

				<div class="lim">
					<div class="friend_list"
						 v-for="friend in friendList"
						 :key="friend[1]">
							<router-link :to="`/users_profile/${friend[4]}`">
								<div class="pp" :style="{backgroundImage: `url(${friend[3]})`}"></div>
								<p>{{ friend[0] }}</p>
							</router-link>
							<div class="buttons">
								<button v-if="!friend[2]" @click="friend[2] = true" class="not_ok">{{ $t('friends.remove') }}</button>
								<button v-if="friend[2]" @click="delete_friends(friend)" class="not_ok">{{ $t('common.confirm') }}</button>
								<button v-if="friend[2]" @click="friend[2] = false" class="normal">{{ $t('common.giveUp') }}</button>
							</div>
					</div>
				</div>
			</div>
		
			<div class="add_friend">
				<h2>{{ $t('friends.searchTitle') }}</h2>
				<form @submit.prevent="search_friends">
					<input type="text"
							 v-model="username"
							 id="search-friends"
							 :placeholder="$t('friends.searchPlaceholder')">
					<button type="submit" >{{ $t('friends.search') }}</button>
				</form>

				<div class="lim">
					<div class="username_list"
						 v-for="user in userList"
						 :key="user.id">
							<router-link :to="`/users_profile/${user.id}`">
								<div class="pp" :style="{ backgroundImage: `url(${user.avatarUrl})` }"></div>
								<p>{{ user.username }}</p>
							</router-link>
							<button @click="add_friend(user)" class="delete">{{ $t('common.addFriend') }}</button>
					</div>
				</div>
			</div>
	
			<div class="invitation">
				<h2>{{ $t('friends.invitationsTitle') }}</h2>

				<div class="lim">
					<div class="invitation_list"
						 v-for="invitation in invitationList"
						 :key="invitation[0]">
							 <router-link :to="`/users_profile/${invitation[4]}`">
								<div class="pp" :style="{ backgroundImage: `url(${invitation[3]})` }"></div>
								<p>{{ $t(invitation[2] ? 'friends.wantsToBeFriend' : 'friends.invitesToPlay', { name: invitation[1] }) }}</p>
							</router-link>
							<div class="buttons">
								<button @click="join(invitation)" v-if="!invitation[2]" class="ok">{{ $t('common.join') }}</button>
								<button @click="accept(invitation)" v-if="invitation[2]" class="ok">{{ $t('friends.accept') }}</button>
								<button @click="refuse_invite(invitation)" v-if="!invitation[2]" class="not_ok">{{ $t('common.refuse') }}</button>
								<button @click="refuse_friends_request(invitation)" v-if="invitation[2]" class="not_ok">{{ $t('common.refuse') }}</button>
							</div>
					</div>
				</div>
			</div>
		</div>
	</main>
</template>

<style scoped>
header {
	text-align: center;
	margin-left: 115px;
	margin-right: 10px;
	margin-bottom: 30px;
	color: white;
}

header h1 {
	margin: 0;
	font-size: 100px;
	padding-left: 20px;
	padding-right: 20px;
}

p {
	margin: 0;
}



main {
	margin-left: 155px;
	margin-top: 50px;
	margin-right: 40px;
}

div.container {
	display: grid;
	grid-template-columns: 1fr 1fr;
	grid-template-rows: 1fr 1fr;
	gap: 20px;

	height: 700px;
}

h2 {
	font-size: 25px;
	margin-bottom: 0;
}

div.lim {
	display: flex;
	flex-direction: column;
	gap: 10px;

	overflow-y: auto;

		border-radius: 6px;
}

div.lim p {
	margin: 5px 0;
}

div.pp {
	background-image: url("../images/profile_picture.webp");
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	width: 28px;
	height: 28px;

		border-radius: 50%;
}



div.container_friend_list {
	padding: 25px;
	padding-top: 1px;

	color: white;
	background-color: #383838;

	grid-column: 1;
		grid-row: 1 / 3;

	border-radius: 6px;

	display: flex;
	flex-direction: column;
	gap: 10px;
}

div.friend_list {
	background-color: #202020;

	width: 100% - 10px;

	padding: 5px;

	border-radius: 6px;

	position: relative;
	display: flex;
}

a {
	display: flex;
	gap: 5px;

	text-decoration: none;
	color: white;
}

div.buttons {
	position: absolute;
	right: 5px;
	top: 5px;

	display: flex;
	gap: 5px;
}

div.buttons button {
	padding: 5px;
	
	text-decoration: none;
	text-align: center;

	font-family: inherit;
		font-size: inherit;

		border: none;
		cursor: pointer;

		border-radius: 6px;
}



div.add_friend {
	padding: 25px;
	padding-top: 1px;

	color: white;
	background-color: #383838;

	grid-column: 2;
	grid-row: 1;

	border-radius: 6px;

	display: flex;
	flex-direction: column;
	gap: 10px;

	overflow: auto;
}

form {
	display: flex;
	gap: 10px;
	margin-bottom: 10px;
}

input {
	padding: 10px;

	border: 1px solid black;
	background-color: #a5a5a5;
	border-radius: 6px;

	font-size: 14px;

	width: 100%;
}

form button {
	padding: 10px;
	
	text-decoration: none;
	text-align: center;

	font-family: inherit;
		font-size: inherit;

		border: none;
		cursor: pointer;

		border-radius: 6px;

	background-color: #202020;
		color: white;
}

form button:hover {
	background-color: #4c4c4c;
	transition: 0.2s;
}

div.username_list {
	background-color: #202020;

	width: 100% - 10px;

	padding: 5px;

	border-radius: 6px;

	position: relative;
	display: flex;
}

div.username_list button {
	position: absolute;
	right: 5px;
	top: 5px;

	padding: 5px;
	
	text-decoration: none;
	text-align: center;

	font-family: inherit;
		font-size: inherit;

		border: none;
		cursor: pointer;

		border-radius: 6px;

	background-color: white;
		color: black;
}

div.username_list button:hover {
	background-color: #979797;
	transition: 0.2s;
}



div.invitation {
	padding: 25px;
	padding-top: 1px;

	color: white;
	background-color: #383838;

	grid-column: 2;
	grid-row: 2;

	border-radius: 6px;

	display: flex;
	flex-direction: column;
	gap: 10px;

	overflow-y: auto;
}

div.invitation_list {
	background-color: #202020;

	width: 100% - 10px;

	padding: 5px;

	border-radius: 6px;	

	position: relative;
	display: flex;
}

div.buttons {
	position: absolute;
	right: 5px;
	top: 5px;

	display: flex;
	gap: 5px;
}

div.buttons button {
	padding: 5px;
	
	text-decoration: none;
	text-align: center;

	font-family: inherit;
		font-size: inherit;

		border: none;
		cursor: pointer;

		border-radius: 6px;
}

div.buttons button.ok {
	background-color: rgb(8, 170, 8);
}

div.buttons button.ok:hover {
	background-color: rgb(1, 120, 1);
	transition: 0.2s;
}

div.buttons button.not_ok {
	background-color: rgb(255, 0, 0);
	color: white;
}

div.buttons button.not_ok:hover {
	background-color: rgb(170, 1, 1);
	transition: 0.2s;
}

div.buttons button.normal {
	background-color: white;
}

div.buttons button.normal:hover {
	background-color: #979797;
	transition: 0.2s;
}



@media screen and (max-width: 800px) {
	main {
		margin-left: 0px;
		margin-right: 0px;
	}
	
	header {
		margin-top: 50px;
		margin-left: 0px;
		margin-right: 0px;
	}
	
	header h1 {
		font-size: 40px;
	}

	header p {
		font-size: 20px;
	}

	div.container {
		display: flex;
		flex-direction: column;
	}
}
</style>