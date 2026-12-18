<script setup>
import { API_URL } from '@/api'
import Side_nav from '@/pages/components/Side_nav.vue'
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

import { useRouter } from 'vue-router'

import { getAvatarUrl, avatarUrls, avatarChoices } from '@/utils/avatar.js'


const router = useRouter()

const { t, locale } = useI18n()

const username = ref('')
const email = ref('')
const password = ref('')
const wallet = ref(0)

const newUsername = ref('')
const newEmail = ref('')
const newPassword = ref('')
const confirmPassword = ref('')

const language = ref('english')

const profilePicture = ref('')

async function changePP(index)
{
	try
	{
		const response = await fetch(`${API_URL}/users/me`,
		{
			method: 'PUT',
			credentials: 'include',
			headers:
			{
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({
				avatar: avatarChoices[index]
			})
		})

		if (!response.ok)
			throw new Error(t('common.errors.unknown'))

		profilePicture.value = getAvatarUrl(avatarChoices[index])
		showPP.value = false
	}
	catch (err)
	{
		error.value = err.message || t('common.errors.unknown')
	}
}


const showPP = ref(false)

const showErrorUsername = ref(false)
const showErrorEmail = ref(false)
const showErrorPassword = ref(false)

const error = ref(null)


async function profile()
{
	error.value = null

	try
	{
		const response_user = await fetch(`${API_URL}/users/me`,
		{
			method: 'GET',
			credentials: 'include',
		})

		if (response_user.status === 401)
		{
			router.push('/login')
			return
		}

		if (!response_user.ok)
			throw new Error(t('common.errors.unknown'))

		const data = await response_user.json()

		username.value = data.username
		email.value = data.email
		locale.value = data.language
		language.value = data.language
		profilePicture.value = getAvatarUrl(data.avatar)

		const response_wallet = await fetch(`${API_URL}/wallets/me`,
		{
			method: 'GET',
			credentials: 'include',
		})

		if (!response_wallet.ok)
			throw new Error(t('profile.errors.connectionFailed'))

		const data2 = await response_wallet.json()
		wallet.value = data2.balance
	}
	catch (err)
	{
		error.value = err.message || t('common.errors.unknown')
	}
}

onMounted(profile)

async function api()
{
	try
	{
		const response = await fetch(`${API_URL}/users/api_key`,
		{
			method: 'POST',
			credentials: 'include',
			headers:
			{
				'Content-Type': 'application/json'
			},
		})

		if (!response.ok)
			throw new Error(t('common.errors.unknown'))

		const data = await response.json()
		alert(data.apiKey)
	}
	catch (err)
	{
		error.value = err.message || t('common.errors.unknown')
	}
}


const showUsername = ref(false)

function closeUsername() {
	showUsername.value = false
	showErrorUsername.value = false
	showErrorEmail.value = false
	showErrorPassword.value = false
}

const showEmail = ref(false)

function closeEmail() {
	showEmail.value = false
	showErrorUsername.value = false
	showErrorEmail.value = false
	showErrorPassword.value = false
}

const showPassword = ref(false)

function closePassword() {
	showPassword.value = false
	showErrorUsername.value = false
	showErrorEmail.value = false
	showErrorPassword.value = false
}


async function change_user(change_password)
{
	error.value = null

	showErrorUsername.value = false
	showErrorEmail.value = false
	showErrorPassword.value = false

	try
	{
		const body = {}

		if (change_password)
		{
			if (newPassword.value !== confirmPassword.value)
			{
				error.value = t('common.errors.passwordMismatch')
				showErrorPassword.value = true
				return
			}

			body.oldPassword = password.value
			body.password = newPassword.value
		}
		else
		{
			if (newUsername.value)
				body.username = newUsername.value

			if (newEmail.value)
				body.email = newEmail.value
		}

		const response = await fetch(`${API_URL}/users/me`,
		{
			method: 'PUT',
			credentials: 'include',
			headers:
			{
				'Content-Type': 'application/json'
			},
			body: JSON.stringify(body)
		})

		if (!response.ok)
		{
			if (response.status === 401)
				throw new Error(t('profile.errors.wrongPassword'))

			if (response.status === 422)
			{
				if (change_password)
					throw new Error(t('profile.errors.passwordTooShort'))

				throw new Error(t('profile.errors.usernameTooLong'))
			}
			if (response.status === 409)
			{
				if (newUsername.value)
					throw new Error(t('profile.errors.usernameAlreadyUsed'))

				if (newEmail.value)
					throw new Error(t('profile.errors.emailAlreadyUsed'))
			}

			throw new Error(t('common.errors.unknown'))
		}
		location.reload()
	}
	catch (err)
	{
		error.value = err.message || t('common.errors.unknown')

		if (change_password)
			showErrorPassword.value = true
		else
		{
			showErrorUsername.value = true
			showErrorEmail.value = true
		}
	}
}

async function change_lang(params)
{
	try
	{
		const response = await fetch(`${API_URL}/users/me`,
		{
			method: 'PUT',
			credentials: 'include',
			headers:
			{
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({
				language: params
			})
		})

		if (!response.ok)
			throw new Error(t('common.errors.unknown'))

		locale.value = params
		language.value = params
	}
	catch (err)
	{
		error.value = err.message || t('common.errors.unknown')
	}
}

async function logout()
{
	error.value = null

	try
	{
		const response = await fetch(`${API_URL}/users/logout`, 
		{
			method: 'POST',
			credentials: 'include',
		})

		if (!response.ok)
		{
			const errorData = await response.json()
			throw new Error(errorData.message || t('profile.errors.logoutFailed'))
		}
		router.push('/login')
	}
	catch(err)
	{
		error.value = err.message
		return
	}
}

const showDelete = ref(false)

async function delete_profile()
{
	error.value = null

	try
	{
		const response = await fetch(`${API_URL}/users/me`, 
		{
			method: 'DELETE',
			credentials: 'include',
		})

		if (!response.ok)
		{
			const errorData = await response.json()
			throw new Error(errorData.message || t('profile.errors.deletionFailed'))
		}
		router.push('/login')
	}
	catch(err)
	{
		error.value = err.message
		console.log('Error: ', err)
		return
	}
}

</script>

<template>
	<Side_nav/>

	<header>
		<h1>{{ $t('profile.title') }}</h1>
		<p>{{ $t('profile.subtitle') }}</p>
	</header>

	<main>
		<div class="profile">
			<button class="pp" @click="showPP = true" :style="{ backgroundImage: `url(${profilePicture})` }"></button>
			<div>
				<h2>{{ username }}</h2>
				<h3>{{ email }}</h3>
				<h3>{{ wallet }} ₳</h3>
			</div>
		</div>
		<button class="api" @click="api">{{ $t('profile.generateApiKey') }}</button>
		<div class="change">
			<button @click="showUsername = true">{{ $t('profile.changeUsername') }}</button>
			<button @click="showEmail = true">{{ $t('profile.changeEmail') }}</button>
			<button @click="showPassword = true">{{ $t('profile.changePassword') }}</button>
		</div>
		<div class="change">
			<button :class="{selected: language === 'en'}" @click="change_lang('en')">
				<div class="english"></div>
				<p>English</p>
			</button>
			<button :class="{selected: language === 'fr'}" @click="change_lang('fr')">
				<div class="french"></div>
				<p>Français</p>
			</button>
			<button :class="{selected: language === 'es'}" @click="change_lang('es')">
				<div class="spanish"></div>
				<p>Español</p>
			</button>
		</div>

		<div class="buttons">
			<button class="confirm" @click="logout">{{ $t('profile.logOut') }}</button>
			<button class="delete" @click="showDelete = true">{{ $t('profile.deleteAccount') }}</button>
		</div>
	</main>



	<div v-if="showPP" class="overlay">
        <div class="popup">
            <h2>{{ $t('profile.changePicture') }}</h2>
            <div class="choices">
                <div class="choice"
                     v-for="(choice, index) in avatarUrls"
                     :key="index"
                     @click="changePP(index)"
                     :style="{backgroundImage: `url(${choice})`}">
                </div>
            </div>
            <div class="buttons">
                <button @click="showPP = false" class="close">{{ $t('common.giveUp') }}</button>
            </div>
        </div>
    </div>

	<div v-if="showUsername" class="overlay">
		<div class="popup">
			<h2>{{ $t('profile.changeUsername') }}</h2>
			<p v-if="showErrorUsername">{{ error }}</p>
			<form @submit.prevent="change_user(false)">
				<label for="new-username">{{ $t('profile.newUsername') }}</label>
				<input type="text"
					   v-model="newUsername"
					   id="new-username"
					   :placeholder="$t('profile.newUsernamePlaceholder')"
					   required>

				<div class="buttons">
					<button class="close" type="button" @click="closeUsername">
						{{ $t('common.giveUp') }}
					</button>
					<button class="confirm" type="submit">
						{{ $t('common.confirm') }}
					</button>
				</div>
			</form>
		</div>
	</div>

	<div v-if="showEmail" class="overlay">
		<div class="popup">
			<h2>{{ $t('profile.changeEmail') }}</h2>
			<p v-if="showErrorEmail">{{ error }}</p>
			<form @submit.prevent="change_user(false)">
				<label for="new-email">{{ $t('profile.newEmail') }}</label>
				<input type="email"
					   v-model="newEmail"
					   id="new-email"
					   :placeholder="$t('profile.newEmailPlaceholder')"
					   required>

				<div class="buttons">
					<button class="close" type="button" @click="closeEmail">
						{{ $t('common.giveUp') }}
					</button>
					<button class="confirm" type="submit">
						{{ $t('common.confirm') }}
					</button>
				</div>
			</form>
		</div>
	</div>

	<div v-if="showPassword" class="overlay">
		<div class="popup">
			<h2>{{ $t('profile.changePassword') }}</h2>
			<p v-if="showErrorPassword">{{ error }}</p>
			<form @submit.prevent="change_user(true)">
				<label for="password">{{ $t('common.password') }}</label>
				<input type="password"
					   v-model="password"
					   id="password"
					   :placeholder="$t('common.passwordPlaceholder')"
					   required>

				<label for="new-password">{{ $t('profile.newPassword') }}</label>
				<input type="password"
					   v-model="newPassword"
					   id="new-password"
					   :placeholder="$t('profile.newPasswordPlaceholder')"
					   required>

				<label for="confirm-new-password">{{ $t('profile.confirmNewPassword') }}</label>
				<input type="password"
					   v-model="confirmPassword"
					   id="confirm-new-password"
					   :placeholder="$t('profile.confirmNewPasswordPlaceholder')"
					   required>

				<div class="buttons">
					<button class="close" type="button" @click="closePassword">
						{{ $t('common.giveUp') }}
					</button>
					<button class="confirm" type="submit">
						{{ $t('common.confirm') }}
					</button>
				</div>
			</form>
		</div>
	</div>

	<div v-if="showDelete" class="overlay">
		<div class="popup">
			<h2 >{{ $t('profile.deleteConfirm') }}</h2>
			<div class="buttons">
				<button class="close" @click="showDelete = false">
					{{ $t('common.noIDont') }}
				</button>
				<button class="delete" @click="delete_profile">
					{{ $t('common.yesIDo') }}
				</button>
			</div>
		</div>
	</div>

</template>

<style scoped>
header {
	text-align: center;
	margin-left: 155px;
	margin-right: 40px;
	margin-bottom: 30px;
	color: white;
}

header h1 {
	margin: 0;
	font-size: 100px;
	padding-left: 20px;
	padding-right: 20px;
}

header p {
	margin: 0;
}



main {
	margin-left: 155px;
	margin-right: 40px;
	background-color: #383838;
	color: white;

	padding: 25px;

	border-radius: 6px;

	position: relative;
}

div.profile {
	display: flex;
	gap: 10px;
}

button.pp {
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	border: none;
	cursor: pointer;

	width: 120px;
	height: 120px;

	border-radius: 50%;
}

h2 {
	margin: 0;
	margin-left: 7px;
	font-size: 45px;
}

h3 {
	margin: 7px;
	margin-top: 0;
	font-size: 20px;
}

button.api {	
	padding: 10px;

	margin-bottom: 10px;
	
	text-decoration: none;
	text-align: center;

	font-family: inherit;
	font-size: inherit;

	border: none;
	cursor: pointer;

	border-radius: 6px;

	position: absolute;
	top: 35px;
	right: 35px;

	background-color: #202020;
	color: white;
}

button.api:hover {
	background-color: #4c4c4c;
	transition: 0.2s;
}



div.change {
	margin: 10px;
	display: flex;
	gap: 10px;
}

div.change button {
	display: flex;
	justify-content: center;
	gap: 10px;

	color: white;
	background-color: #202020;
	
	padding: 10px;
	width: 100%;
	
	text-decoration: none;
	text-align: center;

	font-family: inherit;
	font-size: inherit;

	border: none;
	cursor: pointer;

	border-radius: 6px;
}

div.change button:hover {
	background-color: #4c4c4c;
	transition: 0.2s;
}

div.change button.selected {
	background-color: #808080;
}

div.change div {
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	height: 18px;
}

div.change div.english {
	background-image: url("../images/English_flag.webp");

	width: 30px;
}

div.change div.french {
	background-image: url("../images/French_flag.webp");

	width: 27px;
}

div.change div.spanish {
	background-image: url("../images/Spanish_flag.svg");

	width: 27px;
}

div.change p {
	padding: 0;
	margin: 0;
}



div.history {
	background-color: #202020;

	margin: 10px;
	padding: 10px;

	border-radius: 6px;

	display: flex;
	align-items: flex-end;
	justify-content: space-around;
	gap: 10px;

	overflow-x: auto;
}

div.rounds {
	width: 100%;
}

div.rounds p {
	text-align: center;
}

div.lines {
	width: 100%;
	min-width: 30px;
	max-height: 400px;

	border-radius: 6px;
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

div.buttons button.delete {
	background-color: rgb(255, 0, 0);
	color: white;
}

div.buttons button.delete:hover {
	background-color: rgb(170, 1, 1);
	transition: 0.2s;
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

	border-radius: 10px;
}

div.popup h2 {
	text-align: center;
	margin-bottom: 20px;
}

div.popup p {
	text-align: center;
	font-size: 20px;
	color: red;

	margin-bottom: 0;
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

div.choices {
	display: flex;
	justify-content: center;
	gap: 10px;

	margin-bottom: 20px;
}

div.choice {
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	border: none;
	cursor: pointer;

	width: 100px;
	height: 100px;

	min-width: 100px;
	min-height: 100px;

	border-radius: 50%;
}



div.upload-zone {
	min-height: 220px;

	border: 2px dashed #202020;
	border-radius: 6px;

	display: flex;
	justify-content: center;
	align-items: center;
	text-align: center;

	cursor: pointer;

	padding: 20px;

	margin-bottom: 20px;
}

div.upload-zone.dragging {
	border-color: #4c4c4c;
	background: #4c4c4c40;
	transition: 0.2s;
}

div.upload-zone.has-image {
	flex-direction: column;
	gap: 12px;
}

div.upload-zone:hover {
	border-color: #4c4c4c;
	background: #4c4c4c40;
	transition: 0.2s;
}

img.preview {
	width: 120px;
	height: 120px;

	border-radius: 50%;
}

div.upload-content p {
	color: white;
	font-size: 17px;

	margin: 0;
}

div.upload-content button {
	margin-top: 10px;
}

div.image {
	background-image: url("../images/drag_and_drop.png");
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	height: 50px;
	width: 50px;

	margin: auto;
	margin-bottom: 20px;
}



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

	div.change {
		flex-direction: column;
		margin-bottom: 30px;
	}

	div.buttons {
		flex-direction: column;
	}

	div.profile {
		margin-top: 50px;
	}

	div.popup {
		width: 80%;
	}

	div.choices {
		overflow-x: auto;
	}
}
</style>