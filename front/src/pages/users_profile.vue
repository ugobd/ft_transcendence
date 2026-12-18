<script setup>
import { API_URL } from '@/api'
import Side_nav from '@/pages/components/Side_nav.vue'
import Username from '@/pages/components/User.vue'

import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import router from '@/router'
import { getAvatarUrl } from '@/utils/avatar.js'

const route = useRoute()

const username = ref('')
const wallet = ref(0)
const profile_picture = ref('')

const friend = ref(false)
const blocked = ref(false)
const friendRelationId = ref(null)

const showDelete = ref(false)
const loading = ref(false)
const errorMessage = ref('')

const targetId = () => Number(route.params.id)

async function getProfile()
{
    const id = targetId()

    if (!Number.isInteger(id) || id <= 0)
    {
        errorMessage.value = 'Identifiant utilisateur invalide.'
        return
    }

    try
    {
        const response_users = await fetch(`${API_URL}/users/${id}`,
        {
            method: 'GET',
            credentials: 'include',
        })

        const data = await response_users.json()

        if (!response_users.ok)
            throw new Error(data.message || 'Impossible de récupérer le profil')

        username.value = data.username
        wallet.value = data.wallet.balance
        profile_picture.value = getAvatarUrl(data.avatar)
    }
    catch (error)
    {
        console.error('Erreur récupération profil :', error)
        errorMessage.value = 'Impossible de récupérer ce profil.'
    }
}

async function getFriendStatus()
{
    try
    {
        const response = await fetch(`${API_URL}/friends/me`, {
            method: 'GET',
            credentials: 'include',
        })

        if (!response.ok)
            throw new Error('Impossible de récupérer les amis')

        const friends = await response.json()

        const relation = friends.find(
            item => Number(item.friendId) === targetId()
        )

        if (relation)
        {
            friend.value = true
            friendRelationId.value = relation.id
            blocked.value = relation.block
        }
        else
        {
            friend.value = false
            friendRelationId.value = null
            blocked.value = false
        }
    }
    catch (error)
    {
        console.error('Erreur récupération amitié :', error)
        errorMessage.value = 'Impossible de récupérer votre relation avec cet utilisateur.'
    }
}

async function addFriend()
{
    if (loading.value || friend.value)
        return

    loading.value = true
    errorMessage.value = ''

    try
    {
        const response = await fetch(`${API_URL}/friends`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                friendId: targetId(),
            }),
        })

        const data = await response.json()

        if (!response.ok)
            throw new Error(data.message || 'Impossible d’envoyer la demande')

        errorMessage.value = 'Demande d’ami envoyée.'
    }
    catch (error)
    {
        console.error('Erreur ajout ami :', error)
        errorMessage.value = error.message
    }
    finally
    {
        loading.value = false
    }
}

async function removeFriend()
{
    if (!friendRelationId.value || loading.value)
        return

    loading.value = true
    errorMessage.value = ''

    try
    {
        const response = await fetch(
            `${API_URL}/friends/${friendRelationId.value}`,
            {
                method: 'DELETE',
                credentials: 'include',
            }
        )

        if (!response.ok)
            throw new Error('Impossible de supprimer cet ami')

        friend.value = false
        blocked.value = false
        friendRelationId.value = null
        showDelete.value = false
    }
    catch (error)
    {
        console.error('Erreur suppression ami :', error)
        errorMessage.value = error.message
    }
    finally
    {
        loading.value = false
    }
}

async function toggleBlock()
{
    if (!friendRelationId.value || loading.value)
        return

    loading.value = true
    errorMessage.value = ''

    try
    {
        const newBlockStatus = !blocked.value

        const response = await fetch(
            `${API_URL}/friends/${friendRelationId.value}/block`,
            {
                method: 'PUT',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    block: newBlockStatus,
                }),
            }
        )

        const data = await response.json()

        if (!response.ok)
            throw new Error(data.message || 'Impossible de modifier le blocage')

        blocked.value = data.block
    }
    catch (error)
    {
        console.error('Erreur blocage :', error)
        errorMessage.value = error.message
    }
    finally
    {
        loading.value = false
    }
}

function sendMessage()
{
    if (!friend.value || blocked.value)
        return

    router.push({
        path: '/chats',
        query: {
            friendId: targetId(),
        },
    })
}

async function loadProfile()
{
    friend.value = false
    blocked.value = false
    friendRelationId.value = null
    username.value = ''
    profile_picture.value = ''
    errorMessage.value = ''
    showDelete.value = false

    await Promise.all([
        getProfile(),
        getFriendStatus(),
    ])
}

onMounted(loadProfile)

watch(
    () => route.params.id,
    loadProfile
)
</script>

<template>
    <Side_nav />
    <Username />

    <header>
        <h1>{{ $t('usersProfile.title') }}</h1>
        <p>{{ $t('usersProfile.subtitle') }}</p>
    </header>

    <main>
        <div class="profile">
            <div
                class="pp"
                :style="{ backgroundImage: `url(${profile_picture})` }"
            ></div>

            <div>
                <h2>{{ username }}</h2>
                <p>{{ wallet }} ₳</p>
            </div>
        </div>

        <p v-if="errorMessage" class="error">
            {{ errorMessage }}
        </p>

        <div class="change">
            <button
                v-if="friend && !blocked"
                class="close"
                :disabled="loading"
                @click="sendMessage"
            >
                {{ $t('usersProfile.sendMessage') }}
            </button>

            <button
                v-if="friend"
                :class="blocked ? 'close' : 'delete'"
                :disabled="loading"
                @click="toggleBlock"
            >
                {{ blocked ? $t('usersProfile.unblock') : $t('usersProfile.block') }}
            </button>

            <button
                v-if="!friend"
                class="confirm"
                :disabled="loading"
                @click="addFriend"
            >
                {{ $t('common.addFriend') }}
            </button>

            <button
                v-else
                class="delete"
                :disabled="loading"
                @click="showDelete = true"
            >
                {{ $t('usersProfile.removeFriend') }}
            </button>
        </div>
    </main>

    <div v-if="showDelete" class="overlay">
        <div class="popup">
            <h2>{{ $t('usersProfile.removeConfirm') }}</h2>

            <div class="change">
                <button
                    class="close"
                    :disabled="loading"
                    @click="showDelete = false"
                >
                    {{ $t('common.noIDont') }}
                </button>

                <button
                    class="delete"
                    :disabled="loading"
                    @click="removeFriend"
                >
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

div.pp {
    background-image: url("../images/profile_picture.webp");
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;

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

div.change {
    margin: 10px;
    display: flex;
    gap: 10px;
}

div.change button {
    display: block;
    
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

div.change button.close {
    background-color: #202020;
    color: white;
}

div.change button.close:hover {
    background-color: #4c4c4c;
    transition: 0.2s;
}

div.change button.confirm {
    background-color: white;
    color: black;
}

div.change button.confirm:hover {
    background-color: #979797;
    transition: 0.2s;
}

div.change button.delete {
    background-color: rgb(255, 0, 0);
    color: white;
}

div.change button.delete:hover {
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

div.popup div.change {
    margin: 0;
}

div.popup div.change button {
    margin: 0;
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
    }
}
</style>