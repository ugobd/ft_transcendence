<script setup>
import { SOCKET, API_URL, useSocketEvent } from '@/api'
import Side_nav from '@/pages/components/Side_nav.vue'
import Username from '@/pages/components/User.vue'
import router from '@/router'
import { useRoute } from 'vue-router'

import { getAvatarUrl } from '@/utils/avatar.js'

import { ref, nextTick, onMounted, watch } from 'vue'

const friendList = ref([])

const route = useRoute()

const userId = ref(0)
const chatId = ref(0)
const select = ref(['', 0])

const blocked = ref(false)

const messages = ref([])
// messages.value.push(["message", <is friend ?>, <is invite ?>, <status>])

const msg = ref('')

const autoScroll = ref(null)

// const isWriting = ref(false)

const onMessage = (msg) => {
	if (msg.chatUserId !== userId.value && msg.chatId === chatId.value)
	{
		const data = JSON.parse(msg.message)
		const status = data.isInvite ? 'pending' : 'message'
		messages.value.push([data.data, true, data.isInvite, status]) // [msg, friend msg ?, invite ?, <status>]
	}

	if (autoScroll.value)
	{
		autoScroll.value.scrollTop = autoScroll.value.scrollHeight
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
	if (!destroy_response.ok)
	{
		throw new Error(destroy_response.status)
	}
	const friends = await response.json()
	const users = await users_response.json()

	if (friends.length < 1)
		return

	for (let i = 0; i < users.length; i++)
	{
		for (let j = 0; j < friends.length; j++)
		{
			if (users[i].id === friends[j].friendId)
			{
				friendList.value.push
				([
					users[i].username,
					friends[j].friendId,
					getAvatarUrl(users[i].avatar)
				])
			}
		}
	}
	const friendId = Number(route.query.friendId)

	const requestedFriend = friendList.value.find(friend => friend[1] === friendId)

	select.value = requestedFriend || friendList.value[0]
}

async function get_chat_user_id()
{
	const response = await fetch(`${API_URL}/chat_users/me`,
	{
		method: 'POST',
		credentials: 'include',
		headers:
		{
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(
		{
			'chatId': chatId.value
		})
	})
	if (!response.ok)
	{
		throw new Error(response.status)
	}
	const user = await response.json()
	
	userId.value = user.id
}

async function get_invite_status(raw_invite)
{
	try 
	{
		const data = JSON.parse(raw_invite)

		const response = await fetch(`${API_URL}/invite/${data.id}`,
		{
			method: 'GET',
			credentials: 'include',
		})
		
		const invite_data = await response.json()
		
		if (invite_data)
		{
			console.log(invite_data.status)
			return invite_data.status
		}

		return 'not found'
	}
	catch
	{
		return 'not found'
	}
}

async function get_messages()
{
	const response = await fetch(`${API_URL}/messages/chat`,
	{
		method: 'POST',
		credentials: 'include',
		headers:
		{
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(
		{
			'chatId': chatId.value
		})
	})

	if (!response.ok)
	{
		throw new Error(response.status)
	}
	const message_list = await response.json()

	for (let i = 0; message_list && i < message_list.length; i++)
	{
		const data = JSON.parse(message_list[i].message)
		const status = data.isInvite ? await get_invite_status(data.data) : 'message'
		const isFriend = message_list[i].chatUserId !== userId.value

		messages.value.push([data.data, isFriend, data.isInvite, status])
	}

	await nextTick()

	if (autoScroll.value)
	{
		autoScroll.value.scrollTop = autoScroll.value.scrollHeight
	}
}

async function get_chat()
{
	const response = await fetch(`${API_URL}/chats/me`,
	{
		method: 'POST',
		credentials: 'include',
		headers:
		{
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(
		{
			'friendId': select.value[1]
		})
	})

	if (!response.ok)
	{
		throw new Error(response.status)
	}

	const chat = await response.json()

	chatId.value = chat.id
}

async function sendMessage()
{
	if (!select.value || select.value[1] === 0|| select.value[0] === '' || msg.value === '' || msg.value.length >= 200)
		return
	messages.value.push([msg.value, false, false])
	const response = await fetch(`${API_URL}/messages`,
	{
		method: 'POST',
		credentials: 'include',
		headers:
		{
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(
		{
			'chatUserId': userId.value,
			'chatId': chatId.value,
			'message': msg.value
		})
	})

	msg.value = '';
	if (!response.ok)
	{
		if (response.status === 403)
		{
			blocked.value = true
			messages.value.pop()
			return
		}
		throw new Error(response.status)
	}

	blocked.value = false

	await nextTick()

	if (autoScroll.value)
	{
		autoScroll.value.scrollTop = autoScroll.value.scrollHeight
	}
}


async function join(invite)
{
	const data = JSON.parse(invite)

	const room_response = await fetch(`${API_URL}/rooms/${data.roomId}`,
	{
		method: 'GET',
		credentials: 'include'
	})

	if (!room_response.ok)
	{
		console.error('Room not found')
		return
	}

	const join_response = await fetch(`${API_URL}/rooms/${data.roomId}/join`,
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
		params: { id: data.roomId }
	})
}


async function decline(invite)
{
	const data = JSON.parse(invite)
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
			'requestId': data.id,
			'status': 'declined'
		})
	})
	if (!response.ok)
	{
		throw new Error(response.status)
	}
	location.reload()
}

onMounted(() =>
{
	get_friends()
})

useSocketEvent('message:new', onMessage)

watch(select, async () =>
{
	if (select.value && select.value[1] !== 0 && select.value[0] !== '')
	{
		blocked.value = false
		messages.value = []
		await get_chat()
		await get_chat_user_id()
		await get_messages()

		if (autoScroll.value)
		{
			autoScroll.value.scrollTop = autoScroll.value.scrollHeight
		}
	}
})

</script>


<template>
	<Side_nav/>
	<Username/>

	<header>
		<h1>{{ $t('chats.title') }}</h1>
		<p>{{ $t('chats.subtitle') }}</p>
	</header>

	<main>
		<div class="friend_list">
			<div class="friend"
				v-for="friend in friendList"
				:key="friend[1]"
				:class="{ selected: select[1] === friend[1] }"
				@click="select = friend">
				<div class="pp" :style="{ backgroundImage: `url(${friend[2]})` }"></div>
				<p>{{ friend[0] }}</p>
			</div>
		</div>

		<div class="chat">
			<router-link
				v-if="select[1] !== 0"
				class="user"
				:to="`/users_profile/${select[1]}`">
				<div class="pp" :style="{ backgroundImage: `url(${select[2]})` }"></div>
				<p>{{ select[0] }}</p>
			</router-link>

			<p v-if="blocked" class="error">{{ $t('chats.block') }}</p>

			<div class="messages" ref="autoScroll">
				<div class="message"
					v-for="(msg, index) in messages"
					:key="index"
					:class="{ your_msg: msg[1] != true }">
						<p v-if="!msg[2]">{{ msg[0] }}</p>	<!-- simple message -->

						<p class="grayish" v-if="!msg[1] && msg[2]"> <!-- envoie d'une invite -->
							{{ $t('chats.invitationSent') }}
						</p>

						<div v-if="msg[1] && msg[2]">
							<div v-if="msg[3] === 'pending'">
								<p>{{ select[0] }} sends you an invitation to play</p>
								
								<div class="buttons" v-if="msg[1] && msg[2]">
									<button @click="join(msg[0])" class="ok">
										{{ $t('common.join') }}
									</button>

									<button @click="decline(msg[0])" class="not_ok">
										{{ $t('common.refuse') }}
									</button>
								</div>
							</div>

						<div class="darkgrayish" v-else>
							<p>
									{{ select[0] }} sent you an invitation to play
							</p>
						</div>
					</div>
				</div>
			</div>

			<!-- <p class="writing" v-if="isWriting"> {{ select[0] }} is writing...</p> -->

			<form @submit.prevent="sendMessage">
				<input
					type="text"
					v-model="msg"
					id="send-message"
					:placeholder="$t('chats.messagePlaceholder')">

				<button type="submit">
					{{ $t('chats.send') }}
				</button>
			</form>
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

	display: grid;
	grid-template-columns: 1fr 3fr;
	gap: 20px;

	height: 700px;
}

div.friend_list {
	padding: 10px;

	color: white;
	background-color: #383838;

	border-radius: 6px;

	display: flex;
	flex-direction: column;
	gap: 10px;

	grid-column: 1;

	overflow-y: auto;

	min-width: 100px;
}

div.friend {
	background-color: #202020;

	padding: 5px;

	border-radius: 6px;

	position: relative;

	display: flex;
	gap: 5px;

	cursor: pointer;
}

div.friend:hover {
	background-color: #4c4c4c;
	transition: 0.2s;
}

div.friend.selected {
	background-color: white;
	color: black;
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

div.friend p {
	margin: 5px 0;
}



div.chat {
	padding: 10px;

	color: white;
	background-color: #383838;

	border-radius: 6px;

	grid-column: 2;
}

a.user {
	display: flex;
	gap: 5px;

	margin-bottom: 10px;

	text-decoration: none;
	color: white;
}

a.user div.pp {
	background-image: url("../images/profile_picture.webp");
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	width: 32px;
	height: 32px;

	border-radius: 50%;
}

a.user p {
	font-size: 20px;
	padding-top: 4px;
}

div.chat p.error {
	color: red;
	margin-bottom: 5px;
}

div.messages {
	display: flex;
	flex-direction: column;
	gap: 10px;

	height: 580px;

	overflow-y: auto;

	border-radius: 6px;
}

div.messages::-webkit-scrollbar {
	width: 0;
}

div.message {
	background-color: #202020;
	color: white;
	
	max-width: 70%;

	overflow-wrap: anywhere;
	
	padding: 10px 10px 10px;
	
	border-radius: 6px;

	margin-right: auto;
}

div.your_msg {
	background-color: #646464;
	color: black;

	margin-right: inherit;
	margin-left: auto;
}

div.buttons {
	margin-top: 5px;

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

.grayish {
	color: rgb(42, 42, 42);
}

.darkgrayish {
	color: gray;
}

form {
	display: flex;
	gap: 10px;

	margin-top: 20px;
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

/* p.writing {
	position: absolute;
} */



@media screen and (max-width: 800px) {
	main {
	margin-left: 0px;
	margin-right: 0px;
	}

	header {
	margin-left: 0px;
	margin-right: 0px;
	margin-top: 50px;
	}

	header h1 {
	font-size: 40px;
	}

	header p {
	font-size: 20px;
	}
}
</style>