<script setup>
import { API_URL } from '@/api'
import Side_nav from '@/pages/components/Side_nav.vue'
import Side_nav_game from '@/pages/black_jack-comp/Side_nav_bj.vue'
import Username from '@/pages/components/User.vue'
import Header from '@/pages/black_jack-comp/Header_bj.vue'

import router from '@/router'

import { ref } from 'vue'

const servList = ref([])

const showCreate = ref(false)
const showJoin = ref(false)
const showPassword = ref(false)

const servChosen = ref(null)

const joinPassword = ref('')

const carpet = ref('green')

async function openJoin()
{
	const response = await fetch(`${API_URL}/rooms`,
	{
		method: 'GET',
		credentials: 'include'
	})

	if (!response.ok)
	{
		console.error('fail load serv')
		return
	}
	servList.value = await response.json()
	
	showJoin.value = true
}

async function join(list)
{
	const response =  await fetch(`${API_URL}/rooms/${list.id}/join`,
	{
		method: 'POST',
		credentials: 'include',
		headers:
		{
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(
		{
			password: joinPassword.value,
		})
	})

	if (!response.ok)
	{
		const data = await response.json()
		console.error('Room join failed:', data)
		return
	}
	router.push(`Black_jack_game/${list.id}`)
}

function checkjoin()
{
    if (!servChosen.value)
        return

    if (!servChosen.value.visibility)
    {
        join(servChosen.value)
        return
    }

    showPassword.value = true
}

const showErrorCreate = ref(false)

const serverName = ref('')
const password = ref('')

const visibility = ref(false)
const maxPlayers = ref(1)

async function create_room()
{
	const response = await fetch(`${API_URL}/rooms`,
	{
		method: 'POST',
		credentials: 'include',
		headers:
		{
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(
		{
			'serverName': serverName.value,
			'password': password.value,
			'maxPlayers': maxPlayers.value,
			'visibility': visibility.value,
			'carpet': carpet.value,
		})
	})

	const data = await response.json()

	if (!response.ok)
	{
		console.log('Error', data)
		showErrorCreate.value = true
	}
	else
	{
		router.push({ name: 'black_jack_game', params: {id : data.id}})
	}
}

</script>

<template>
	<Side_nav/>
	<Side_nav_game/>
	<div class="User"><Username/></div>
	<Header/>

	<main>
	<div class="play">
		<button @click="showCreate = true">
			<h3>{{ $t('blackjack.create') }}</h3>
			<p>{{ $t('blackjack.createDesc') }}</p>
		</button>
		<button @click="openJoin">
			<h3>{{ $t('common.join') }}</h3>
			<p>{{ $t('blackjack.joinDesc') }}</p>
		</button>
	</div>

	<div v-if="showCreate" class="overlay">
		<div class="popup">
			<h2>{{ $t('blackjack.create') }}</h2>
			<p class="error" v-if="showErrorCreate">{{ $t('blackjack.nameInUse') }}</p>
			<form @submit.prevent="create_room">
				<p>{{ $t('blackjack.visibility') }}</p>
				<div class="visibility">
					<button type="button"
							:class="{ selected: visibility === false }"
							@click="visibility = false"
							>{{ $t('blackjack.public') }}</button>

					<button type="button"
							:class="{ selected: visibility === true }"
							@click="visibility = true"
							>{{ $t('blackjack.private') }}</button>
				</div>

				<label for="server-name">{{ $t('blackjack.serverName') }}</label>
				<input type="text"
					   v-model="serverName"
					   id="server-name"
					   :placeholder="$t('blackjack.serverNamePlaceholder')">

				<label v-if="visibility" for="server-password">{{ $t('blackjack.enterPassword') }}</label>
				<input  v-if="visibility" type="password"
						v-model="password"
						id="server-password"
						:placeholder="$t('blackjack.serverPasswordPlaceholder')">

				<label for="max-player" class="rangeselect">{{ $t('blackjack.maxPlayers') }}</label>
				<input type="range"
						v-model="maxPlayers"
						id="max-player"
						min="1"
						max="5"
						class="range">
				<span>{{ $t('blackjack.playerCount', Number(maxPlayers)) }}</span>				

				<div class="carpet">
					<button type="button"
							:class="{selected: carpet === 'blue'}"
							@click="carpet = 'blue'"
							class="blue">
						<p>{{ $t('blackjack.blueCarpet') }}</p>
						<img src="../images/blue_carpet.webp">
					</button>
					<button type="button"
							:class="{selected: carpet === 'cyan'}"
							@click="carpet = 'cyan'"
							class="cyan">
						<p>{{ $t('blackjack.cyanCarpet') }}</p>
						<img src="../images/cyan_carpet.webp">
					</button>
					<button type="button"
							:class="{selected: carpet === 'green'}"
							@click="carpet = 'green'"
							class="green">
						<p>{{ $t('blackjack.greenCarpet') }}</p>
						<img src="../images/green_carpet.webp">
					</button>
					<button type="button"
							:class="{selected: carpet === 'red'}"
							@click="carpet = 'red'"
							class="red">
						<p>{{ $t('blackjack.redCarpet') }}</p>
						<img src="../images/red_carpet.webp">
					</button>
				</div>

				<div class="buttons">
					<button class="close" type="button" @click="showCreate = false">
						{{ $t('common.giveUp') }}
					</button>
					<button class="confirm" type="submit">
						{{ $t('common.confirm') }}
					</button>
				</div>
			</form>
		</div>
	</div>

	<div v-if="showJoin" class="overlay">
		<div class="popup">
			<h2>{{ $t('common.join') }}</h2>
			<div class="serv_list">
				<div class="serv"
					 v-for="serv in servList"
					 :key="serv"
					 :class="{ chosen: servChosen === serv}"
					 @click="servChosen = serv">
						<p class="servname">{{ serv.name }}</p>
						<div v-if="serv.visibility" class="padlock"></div>
						<p class="players">{{ serv.players }}/{{ serv.maxPlayers }}</p>
				</div>
			</div>

			<div class="buttons">
				<button class="close" type="button" @click="showJoin = false">
					{{ $t('common.close') }}
				</button>
				<button class="confirm" type="submit" @click="checkjoin">
					{{ $t('common.join') }}
				</button>
			</div>
		</div>
	</div>

	<div v-if="showPassword" class="overlay">
		<div class="popup">
			<h2>{{ $t('blackjack.joinPrivate', { name: servChosen[0] }) }}</h2>
			<form @submit.prevent="">
				<label for="server-join-password">{{ $t('blackjack.enterPassword') }}</label>
				<input type="password"
						v-model="joinPassword"
						id="server-join-password"
						:placeholder="$t('blackjack.serverPasswordPlaceholder')">
	
				<div class="buttons">
					<button class="close" type="button" @click="showPassword = false">
						{{ $t('common.close') }}
					</button>
					<button class="confirm" type="submit" @click="join(servChosen)">
						{{ $t('common.join') }}
					</button>
				</div>
			</form>
		</div>
	</div>
	</main>
</template>

<style scoped>
main {
	margin-left: 155px;
	margin-top: 415px;
	margin-right: 155px;
}

div.User {
    transform: translateX(-115px);
}

div.play {
	display: flex;
	gap: 40px;
}

div.play a {
	display: block;

	color: white;
	background-color: #383838;

	padding: 30px;
	width: 100%;

	text-decoration: none;
	text-align: center;

	border-radius: 6px;
}

div.play a:hover {
	background-color: #4e4e4e;
	transition: 0.2s;
}

div.play button {
	display: block;

	color: white;
	background-color: #383838;
	
	padding: 30px;
	width: 100%;
	
	text-decoration: none;
	text-align: center;

	font-family: inherit;
	font-size: inherit;

	border: none;
	cursor: pointer;

	border-radius: 6px;
}

div.play button:hover {
	background-color: #4e4e4e;
	transition: 0.2s;
}

div.play h3 {
	font-size: 25px;
}






div.overlay {
	position: fixed;

	top: 0;
	left: 0;

	width: 100%;
	height: 100%;

	background-color: rgba(0, 0, 0, 0.7);

	display: flex;
	justify-content: center;
	align-items: center;

	z-index: 1000;
}

div.popup {
	position: relative;

	width: 40%;

	padding: 30px;

	background-color: #383838;
	color: white;

	border-radius: 6px;
}

div.popup h2 {
	margin: 0;
	text-align: center;
	margin-bottom: 20px;
	font-size: 45px;
}

div.popup p {
	color: white;
	margin: 8px;
	font-weight: bold;
	font-size: 20px;
}



div.popup form {
	display: flex;
	flex-direction: column;
}

div.popup label {
	color: white;
	margin: 8px;
	font-weight: bold;
	font-size: 20px;
}

div.popup input {
	padding: 10px;
	margin: 8px;
	margin-top: 0;
	margin-bottom: 20px;

	border: 1px solid black;
	background-color: #a5a5a5;
	border-radius: 6px;

	font-size: 14px;
}

div.popup p {
	color: white;
	margin: 8px;
	font-weight: bold;
	font-size: 20px;
}

div.popup p.error {
	text-align: center;
    font-size: 20px;
    color: red;

    margin-bottom: 0;
}



div.popup div.visibility {
    display: flex;
    gap: 10px;
	margin: 0 10px 0 10px;
}

div.popup div.visibility button {
    background-color: #202020;
    color: white;

	display: block;
	
	padding: 10px;
	width: 100%;

	margin-bottom: 20px;
	
	text-decoration: none;
	text-align: center;

	font-family: inherit;
	font-size: inherit;

	border: none;
	cursor: pointer;

	border-radius: 6px;
}

div.popup div.visibility button.selected {
    background-color: white;
	color: black;
}

div.popup div.visibility button:hover {
    background-color: #4c4c4c;
}

div.popup div.visibility button.selected:hover {
    background-color: #979797;
}



div.popup input.range {
	margin-bottom: 0;

	appearance: none;
    -webkit-appearance: none;

    height: 1px;

    background: #202020;
    border-radius: 6px;

	cursor: pointer;
}

div.popup input.range::-webkit-slider-thumb {
	-webkit-appearance: none;
    appearance: none;

    width: 22px;
    height: 22px;

    border-radius: 50%;
    border: 3px solid white;

    background: #383838;

    cursor: grab;
}

div.popup input.range::-webkit-slider-thumb:active {
    cursor: grabbing;
}

div.popup span {
	margin-bottom: 20px;
	margin-left: 10px;
}

div.carpet {
    margin: 0 10px 0 10px;

    display: flex;
    gap: 10px;
}

div.carpet button {
    background-color: #202020;
    color: white;

    display: block;
    
    padding: 10px;
    width: 100%;

    margin-bottom: 20px;
    
    text-decoration: none;
    text-align: center;

    font-family: inherit;
    font-size: inherit;

    border: none;
    cursor: pointer;

    border-radius: 6px;
}

div.carpet button.selected {
    background-color: white;
}

div.carpet button:hover {
    background-color: #4c4c4c;
}

div.carpet button.selected:hover {
    background-color: #979797;
}

div.carpet p {
    font-size: inherit;
}

div.carpet button.selected p {
    color: black;
}

div.carpet img {
    width: 50px;
    height: 30px;
}


div.popup div.serv_list {
	margin: 10px;
	margin-bottom: 20px;

	max-height: 500px;
	overflow-y: auto;

	display: flex;
	flex-direction: column;
	gap: 10px;

    border-radius: 6px;
}

div.popup div.serv {
    background: #202020;
	position: relative;

    border-radius: 6px;
}

div.popup div.serv:hover {
	background-color: #4c4c4c;
	transition: 0.2s;
}

div.popup div.serv.chosen {
    background-color: #808080;
}

div.popup div.serv p.servname {
	margin-left: 15px;
}

div.padlock {
	position: absolute;
	top: 8px;
	right: 43px;

	background-image: url("../images/padlock.png");
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	height: 22px;
	width: 20px;
}

div.popup div.serv p.players {
	position: absolute;
	top: 0;
	right: 5px;
}






div.buttons {
	display: flex;
	gap: 10px;
	margin: 0 10px 0 10px;
}

div.buttons button {
	display: block;
	
	padding: 10px;
	width: 100%;

	margin-bottom: 10px;
	
	text-decoration: none;
	text-align: center;

	font-family: inherit;
	font-size: inherit;

	border: none;
	cursor: pointer;

	border-radius: 6px;
}

div.buttons button.close {
	background-color: #202020;
	color: white;
}

div.buttons button.close:hover {
	background-color: #4c4c4c;
	transition: 0.2s;
}

div.buttons button.confirm {
	background-color: white;
	color: black;
}

div.buttons button.confirm:hover {
	background-color: #979797;
	transition: 0.2s;
}



@media screen and (max-width: 800px) {
	div.User {
        transform: translate(-48px, -50px);
    }

	main {
		margin-left: 10px;
		margin-top: 315px;
		margin-right: 10px;
	}

	div.play a {
		padding: 10px;
	}

	div.popup {
		width: 80%;
	}

	div.carpet {
        flex-direction: column;
        margin-bottom: 20px;
    }

    div.carpet button {
        margin-bottom: 0;
    }
}
</style>