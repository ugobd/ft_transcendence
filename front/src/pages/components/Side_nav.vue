<script setup>
import { API_URL, SOCKET, useSocketEvent } from '@/api'
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'


const router = useRouter()

const nb_notif_friends = ref(0)
const nb_notif_chats = ref(0)
const userId = ref(0)

async function me()
{
    try
    {
        const response = await fetch(`${API_URL}/users/me`,
        {
            method: 'GET',
            credentials: 'include',
        })

        if (response.status === 401)
        {
            router.replace('/login')
            return false
        }

        if (!response.ok)
            throw new Error(`Failed to get user: ${response.status}`)

        const user = await response.json()
        userId.value = user.id

        return true
    }
    catch (err)
    {
        console.error('Session check failed:', err)
        router.replace('/login')
        return false
    }
}

onMounted(async () =>
{
    const connected = await me()
    await count_notif()

    if (!connected)
        return

    if (!SOCKET.connected)
        SOCKET.connect()

})

async function count_notif()
{
    nb_notif_chats.value = 0
    nb_notif_friends.value = 0

    const response = await fetch(`${API_URL}/notification/me`,
    {
        method: 'GET',
        credentials: 'include',
    })

    if (!response.ok)
        throw new Error(response.status)

    const notifications = await response.json()

    for (let i = 0; i < notifications.length; i++)
    {
        if (notifications[i].receiverId === userId.value)
        {
            switch (notifications[i].type)
            {
                case 'message':
                    nb_notif_chats.value++
                    break

                case 'friend_request':
                    nb_notif_friends.value++
                    break

                case 'invite_request':
                    nb_notif_friends.value++
                    nb_notif_chats.value++
                    break

                default:
                    break
            }
        }
    }
}

const showSNav = ref(false)

function toggleSNav()
{
    showSNav.value = !showSNav.value
}

const onNotification = (notif) =>
{
    if (notif.receiverId === userId.value)
    {
        switch (notif.type)
        {
            case 'message':
                nb_notif_chats.value++
                break

            case 'friend_request':
                nb_notif_friends.value++
                break

            case 'invite_request':
                nb_notif_friends.value++
                nb_notif_chats.value++
                break

            default:
                break
        }
    }
}

const onConnect = () => console.log('socket connected', SOCKET.id)
const onError = (e) => console.log('socket error:', e.message)

useSocketEvent('connect', onConnect)
useSocketEvent('connect_error', onError)
useSocketEvent('notification:new', onNotification)
</script>

<template>
    <button
        @click="toggleSNav"
        class="open_snav"
        :class="{ bopen: showSNav }"
    >
        {{ showSNav ? '<=' : '=>' }}
    </button>

    <nav :class="{ open: showSNav }">
        <ul>
            <li>
                <router-link to="/">
                    <p>{{ $t('sideNav.home') }}</p>
                    <div class="home"></div>
                </router-link>
            </li>

            <li>
                <router-link to="/black_jack">
                    {{ $t('sideNav.blackjack') }}
                </router-link>
            </li>

            <li>
                <router-link to="/friends">
                    <p>{{ $t('sideNav.friends') }}</p>
                    <div class="friends"></div>
                </router-link>
            </li>

            <li>
                <router-link to="/chats">
                    <p>{{ $t('sideNav.chats') }}</p>
                    <div class="chats"></div>
                </router-link>
            </li>

            <li>
                <router-link to="/profile">
                    <p>{{ $t('sideNav.profile') }}</p>
                    <div class="profile"></div>
                </router-link>
            </li>
        </ul>

        <div
            class="notif_friends"
            v-if="nb_notif_friends !== 0"
        >
            {{ nb_notif_friends < 10 ? nb_notif_friends : '9+' }}
        </div>

        <div
            class="notif_chats"
            v-if="nb_notif_chats !== 0"
        >
            {{ nb_notif_chats < 10 ? nb_notif_chats : '9+' }}
        </div>

        <ul class="bottom">
            <li>
                <router-link to="/privacy" target="_blank">
                    {{ $t('sideNav.privacyPolicy') }}
                </router-link>
            </li>

            <li>
                <router-link to="/terms" target="_blank">
                    {{ $t('sideNav.termsOfService') }}
                </router-link>
            </li>
        </ul>
    </nav>
</template>

<style scoped>
button.open_snav {
    position: fixed;
    top: 0;
    left: 0;
    display: none;
    color: white;
    background-color: #383838;
    padding: 10px;
    text-decoration: none;
    text-align: center;
    font-family: inherit;
    font-size: 20px;
    border: none;
    cursor: pointer;
    border-radius: 6px;
    z-index: 1000;
}

nav {
    position: fixed;
    top: 0;
    left: 0;
    width: 115px;
    height: 100%;
    background-color: #383838;
    z-index: 1000;
    overflow-y: auto;
}

nav ul {
    list-style: none;
    padding: 0;
    margin: 0;
}

nav li {
    margin: 10px;
    margin-top: 20px;
}

nav a {
    display: flex;
    text-decoration: none;
    color: white;
    background-color: #202020;
    padding: 10px;
    border-radius: 6px;
}

nav a:hover {
    background-color: #4c4c4c;
    transition: 0.2s;
}

nav a p {
    padding: 0;
    margin: 0;
}

ul div {
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    margin-left: auto;
}

ul div.home {
    background-image: url("../../images/side_nav/home.png");
    height: 18px;
    width: 21px;
}

ul div.friends {
    background-image: url("../../images/side_nav/friends.png");
    height: 18px;
    width: 24px;
}

ul div.chats {
    background-image: url("../../images/side_nav/chats.png");
    height: 18px;
    width: 20px;
}

ul div.profile {
    background-image: url("../../images/side_nav/profile.png");
    height: 18px;
    width: 17px;
}

div.notif_friends {
    position: absolute;
    background-color: red;
    color: white;
    text-align: center;
    width: 20px;
    padding: 1px;
    padding-top: 2px;
    padding-bottom: 2px;
    top: 129px;
    left: 90px;
    border-radius: 50%;
}

div.notif_chats {
    position: absolute;
    background-color: red;
    color: white;
    text-align: center;
    width: 20px;
    padding: 1px;
    padding-top: 2px;
    padding-bottom: 2px;
    top: 188px;
    left: 90px;
    border-radius: 50%;
}

ul.bottom {
    position: absolute;
    bottom: 0;
    width: 100%;
    transition: transform 0.3s ease;
}

@media screen and (max-width: 800px) {
    button.open_snav {
        display: block;
    }

    button.bopen {
        transform: translateX(115px);
        transition: transform 0.3s ease;
    }

    nav {
        transform: translateX(-100%);
        transition: transform 0.3s ease;
    }

    nav.open {
        transform: translateX(0);
    }
}

@media screen and (max-height: 440px) {
    nav.open ul.bottom {
        position: inherit;
        bottom: inherit;
    }
}
</style>
