<script setup>
import { SOCKET, API_URL, useSocketEvent } from '@/api'
import Side_nav from '@/pages/components/Side_nav.vue'
import Side_nav_game from '@/pages/black_jack-comp/Side_nav_bj.vue'

import { useRoute } from 'vue-router'
import router from '@/router'

import { getAvatarUrl } from '@/utils/avatar'

import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'

onMounted(async () =>
{
    const loggedIn = await me()

    if (!loggedIn)
        return

    await get_room()
    await get_friends()
    await getCurrentRound()
})

const route = useRoute()

const carpet = ref()

const role = ref('')

const user = ref('')
const profilePicture = ref('')

const participant = ref('')

const participants = ref([])

const player1Hands = ref([])
const player2Hands = ref([])
const player3Hands = ref([])
const player4Hands = ref([])
const player5Hands = ref([])

const playerHandsSlots =
[
	player1Hands,
	player2Hands,
	player3Hands,
	player4Hands,
	player5Hands
]

const player1Scores = ref([])
const player2Scores = ref([])
const player3Scores = ref([])
const player4Scores = ref([])
const player5Scores = ref([])

const dealerValue = ref(0)

const playerScoresSlots =
[
	player1Scores,
	player2Scores,
	player3Scores,
	player4Scores,
	player5Scores
]

const playerHandStatuses = ref([])

const playerSlots = ref({})

const bettingSeconds = ref(0)
let bettingInterval = null
const bettingOpen = ref(false)
const playTime = ref(false)

let betTimeout = null

const playTimer = ref(0)
let playInterval = null

useSocketEvent('blackjack:updated', onBlackjackUpdated)

onBeforeUnmount(() =>
{
	if (bettingInterval)
		clearInterval(bettingInterval)

	if (betTimeout)
		clearTimeout(betTimeout)

	if (playInterval)
		clearInterval(playInterval)
})

async function get_room()
{
	try
	{
		const id = route.params.id

		const response = await fetch(`${API_URL}/rooms/${id}`,
		{
			method: 'GET',
			credentials: 'include',
		})

		const data = await response.json()

		if (!response.ok)
		{
			console.error('Error recover room: ', data)
			return
		}

		carpet.value = new URL(`../images/${data.carpet}_carpet.webp`,import.meta.url).href
	}
	catch(error)
	{
		console.error('network error: ', error)
	}
}

async function getRoomParticipants()
{
	try
	{
		const id = route.params.id

		const response = await fetch(`${API_URL}/rooms/${id}/participant`,
		{
			method: 'GET',
			credentials: 'include',
		})

		const data = await response.json()

		if (!response.ok)
		{
			console.error('Error recover participants: ', data)
			return
		}

		participants.value = data.participants
		calculatePlayerSlots()
	}
	catch(error)
	{
		console.error('network error: ', error)
	}
}

function getPlayerSlot(actorUserId, participants, myUserId)
{
	const players = participants.filter((p) => p.role !== 'spectator')
	
	const actorIndex = players.findIndex(
		(p) => Number(p.userId) === Number(actorUserId))

	if (actorIndex === -1)
		return null

	let myIndex = players.findIndex(
		(p) => Number(p.userId) === Number(myUserId))

	if (myIndex === -1)
		myIndex = 0

	return ((actorIndex - myIndex + players.length) % players.length) + 1
}

function calculatePlayerSlots()
{
	const slots = {}

	for (const player of participants.value)
	{
		if (player.role === 'spectator')
			continue

		slots[player.userId] = getPlayerSlot(
			player.userId,
			participants.value,
			user.value.id
		)
	}

	playerSlots.value = slots
}

async function getCurrentRound()
{
	try
	{
		const id = route.params.id
		
		const response = await fetch(`${API_URL}/round/${id}/current`,
		{
			method: 'GET',
			credentials: 'include',
		})

		if (response.status === 404)
			return
		
		const data = await response.json()
		
		if (!response.ok)
		{
			console.error('Error recover round: ', data)
			return
		}
		
		for (const hands of playerHandsSlots)
			hands.value = []
		for (const scores of playerScoresSlots)
			scores.value = []
		for (const bets of playerBetsSlots)
			bets.value = 0

		playerHandStatuses.value = []

		dealerCards.value = data.dealerCards.map(card => cardView(card))
		dealerValue.value = data.dealerValue

		for (const hand of data.hands)
		{
			const slot = getPlayerSlot(
			hand.userId,
			participants.value,
			user.value.id)
			
			if (!slot)
			continue
				
			playerHandsSlots[slot - 1].value.push(hand.cards.map(card => cardView(card)))
			playerScoresSlots[slot - 1].value.push(hand.value)
			playerBetsSlots[slot - 1].value += Number(hand.betAmount)
			if (slot === 1)
			playerHandStatuses.value.push(hand.status)
		}

		playTime.value = data.status !== 'finished' && playerHandStatuses.value.includes('playing')
	}
	catch(error)
	{
		console.error('network error: ', error)
	}
}

const playersBySlot = computed(() =>
{
	return participants.value
		.filter((player) => player.role !== 'spectator')
		.sort((a, b) =>
			(playerSlots.value[a.userId] ?? 99) - (playerSlots.value[b.userId] ?? 99))
})

const showInvite = ref(false)

const friendList = ref ([])

async function get_friends()
{
	try
	{
		friendList.value = []

		const response = await fetch(`${API_URL}/friends/me`, 
		{
			method: 'GET',
			credentials: 'include',
		})

		if (!response.ok)
			throw new Error(`Frends request failed: ${response.status}`)

		const users_response = await fetch(`${API_URL}/users`,
		{
			method: 'GET',
			credentials: 'include',
		})

		if (!users_response.ok)
			throw new Error(`Users request failed: ${users_response.status}`)
		
		const friends = await response.json()
		const users = await users_response.json()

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
	}
	catch(error)
	{
		console.error('network error: ', error)
	}
}

async function sendInvite(friend_id)
{
	try
	{
		const response = await fetch(`${API_URL}/invites`,
		{
			method: 'POST',
			credentials: 'include',
			headers:
			{
				'Content-Type': 'application/json'
			},
			body: JSON.stringify(
			{
				'roomId': route.params.id,
				'fromUserId': user.value.id,
				'toUserId': friend_id,
			})
		})

		const data = await response.json()

		if (!response.ok)
		{
			console.error('Sending of invitation failed: ', data)
		}
	}
	catch(error)
	{
		console.error('network error: ', error)
	}
}

// ------------ player control (when he play) ------------

function startPlayTimer(endsAt)
{
	if (playInterval)
		clearInterval(playInterval)

	const updateTimer = () =>
	{
		const remaining = Math.max(
			0,
			Math.ceil((new Date(endsAt).getTime() - Date.now()) / 1000)
		)

		playTimer.value = remaining

		if (remaining <= 0)
		{
			clearInterval(playInterval)
			playInterval = null
		}
	}

	updateTimer()
	playInterval = setInterval(updateTimer, 250)
}

function stopPlayTimer()
{
	if (playInterval)
	{
		clearInterval(playInterval)
		playInterval = null
	}

	playTimer.value = 0
}

function startBettingTimer(endsAt)
{
	if (bettingInterval)
		clearInterval(bettingInterval)

	bettingOpen.value = true

	const updateTimer = () =>
	{
		const remaining = Math.max(
			0,
			Math.ceil((new Date(endsAt).getTime() - Date.now()) / 1000))

		bettingSeconds.value = remaining

		if (remaining <= 0)
		{
			if (betTimeout)
			{
				clearTimeout(betTimeout)
				betTimeout = null
			}
			clearInterval(bettingInterval)
			bettingInterval = null
			bettingOpen.value = false
		}
	}

	updateTimer()
	bettingInterval = setInterval(updateTimer, 250)
}

function scheduleBet()
{
	if (betTimeout)
		clearTimeout(betTimeout)

	betTimeout = setTimeout(sendBet, 300)
}

async function AddtoBet(value, event)
{
	if (!bettingOpen.value)
		return

	player1bet.value += value;
	playerBetsSlots[0].value = player1bet.value

	const image = getComputedStyle(event.currentTarget).backgroundImage

	if (!player1Coins.value.some(coin => coin.value === value))
	{
		player1Coins.value.push
		({
			value: value,
			image: image
		})
	}
	scheduleBet()
}

async function sendBet()
{
	try
	{
		if (!bettingOpen.value)
			return

		const id = route.params.id

		const response = await fetch(`${API_URL}/round/${id}/bet`,
		{
			method: 'POST',
			credentials: 'include',
			headers:
			{
				'Content-Type': 'application/json'
			},
			body: JSON.stringify
			({
				bet: player1bet.value,
			})
		})

		const data = await response.json()

		if (!response.ok) {
			console.error('Error register bet: ', data)
			return
		}
	}
	catch(error)
	{
		console.error('network error: ', error)
	}
}

async function clearBet()
{
	try
	{
		if (!bettingOpen.value)
			return

		player1bet.value = 0
		player1Coins.value = []
		playerBetsSlots[0].value = 0

		if (betTimeout)
		{
			clearTimeout(betTimeout)
			betTimeout = null
		}

		const id = route.params.id
		
		const response = await fetch(`${API_URL}/round/${id}/bet`,
		{
			method: 'POST',
			credentials: 'include',
			headers:
			{
				'Content-Type': 'application/json'
			},
			body: JSON.stringify
			({
				bet: 0
			})
		})

		const data = await response.json()

		if (!response.ok)
		{
			console.error('Error clear bet: ', data)
			return
		}
	}
	catch(error)
	{
		console.error('network error: ', error)
	}
}

function getCoinPosition(index, radius)
{
	if (index === 0)
	{
		return { left: '0px', top: '10px' }
	}
	
	const angle = 22.5 + (index - 1) * 60

	const radians = angle * Math.PI / 180

	const x = Math.sin(radians) * radius
	const y = -Math.cos(radians) * radius

	return {
			left: `${x}px`,
			top: `${y + 10}px`
	}
}

const player1bet = ref(0)
const player2bet = ref(0)
const player3bet = ref(0)
const player4bet = ref(0)
const player5bet = ref(0)

const playerBetsSlots =
[
	player1bet,
	player2bet,
	player3bet,
	player4bet,
	player5bet,
]

const player1Coins = ref([])
const player2Coins = ref([])
const player3Coins = ref([])
const player4Coins = ref([])
const player5Coins = ref([])

// ------------ animation/cards fuctions ------------
const cardValues = {
	'AC': 'Ace',
	'KI': 'King',
	'QU': 'Queen',
	'JA': 'Jack',
	'02': '2',
	'03': '3',
	'04': '4',
	'05': '5',
	'06': '6',
	'07': '7',
	'08': '8',
	'09': '9',
	'10': '10'
}

const cardSuits = {
	'H': 'Hearts',
	'D': 'Diamonds',
	'S': 'Spades',
	'C': 'Clubs'
}

const drawPile = ref(null)
const Draw = ref(null)
const isAnimating = ref(false)

const dealerCards = ref([])

async function DealerTurn(card)
{
	while (isAnimating.value)
		await new Promise(resolve => setTimeout(resolve, 10))

	isAnimating.value = true

	const value = `${card[0]}${card[1]}`
	const suit = card[2]

	const image	= new URL(
		`../images/cards/${cardSuits[suit]}/${cardValues[value]}_of_${cardSuits[suit]}.png`,
		import.meta.url
	).href

	dealerCards.value.push
	({
		image: `url(${image})`
	})

	await nextTick()

	const pile = drawPile.value.getBoundingClientRect()
	const pileCenterX = pile.left + pile.width / 2
	const pileCenterY = pile.top + pile.height / 2

	const container = document.querySelector('.dealer-cards').getBoundingClientRect()

	const targetCenterX = container.right - 31.5
	const targetCenterY = container.top + 44
	
	const x = targetCenterX - pileCenterX
	const y = targetCenterY - pileCenterY

	Draw.value.style.opacity = '1'

	await Draw.value.animate
	(
		[
			{ transform: 'translate(0, 0) rotate(210deg)' },
			{ transform: `translate(${x}px, ${y}px)` }
		],
		{
			duration: 800,
			easing: 'ease-out',
			fill: 'forwards'
		}
	).finished.then(() =>
	{
		const lastCard = dealerCards.value.at(-1)

		if (lastCard)
			lastCard.visible = true

		Draw.value.style.opacity = '0'
		Draw.value.style.transform = 'translate(0, 0)'

		isAnimating.value = false
	})
}

async function putDealerCards(cards)
{
	for (let i = 1; i < cards.length; i++)
	{
		await DealerTurn(cards[i])
	}
}

async function PlayersDrawAnimation(playerHands, playerNum, handIndex)
{
	while (isAnimating.value)
		await new Promise(resolve => setTimeout(resolve, 10))

	isAnimating.value = true

	const pile = drawPile.value.getBoundingClientRect()
	const pileCenterX = pile.left + pile.width / 2
	const pileCenterY = pile.top + pile.height / 2

	const element = document.querySelector
	(
		`.player${playerNum}-hand-${handIndex}`
	)

	if (!element)
	{
		console.error(`Conteneur player${playerNum}-hand-${handIndex} introuvable`)
		isAnimating.value = false
		return
	}

	const container = element.getBoundingClientRect()

	let lefting = 5
	let topping = 15
	let topmarg = 62

	let height = 88
	let width = 63

	if (playerNum != 1)
	{
		lefting = 1.5

		height = 66
		width = 48
	}

	const targetCenterX = container.left + container.width / 2 + (playerHands[handIndex].length - 1) * lefting
	const targetCenterY = container.top + topmarg + (playerHands[handIndex].length - 1) * topping
		
	const x = targetCenterX - pileCenterX
	const y = targetCenterY - pileCenterY
		
	Draw.value.style.opacity = '1'
		
	await Draw.value.animate
	(
		[
			{
				transform: 'translate(0, 0) rotate(210deg)',
				width: '63px',
				height: '88px'
			},
			{
				transform: `translate(${x}px, ${y}px)`,
				width: `${width}px`,
				height: `${height}px`
			}
		],
		{
			duration: 800,
			easing: 'ease-out',
			fill: 'forwards'
		}
	).finished.then(() =>
	{
		playerHands[handIndex][playerHands[handIndex].length - 1].visible = true

		Draw.value.style.opacity = '0'
		Draw.value.style.transform = 'translate(0, 0) rotate(210deg)'
		Draw.value.style.width = '63px'
		Draw.value.style.height = `88px`
		
		isAnimating.value = false
	})
}

async function PlayersDraw(playerHands, playerNum, handIndex, card)
{
	const value = `${card[0]}${card[1]}`
	const suit = card[2]

	const image	= new URL(`../images/cards/${cardSuits[suit]}/${cardValues[value]}_of_${cardSuits[suit]}.png`, import.meta.url).href

	playerHands[handIndex].push
	({
		image: `url(${image})`
	})

	await nextTick()
	await PlayersDrawAnimation(playerHands, playerNum, handIndex)
}

async function PutPlayersHands(playerHands, playerNum, handIndex, cards)
{
	playerHands.push([])

	await nextTick()

	for (let i = 0; i < cards.length; i++)
	{
		await PlayersDraw(playerHands, playerNum, handIndex, cards[i])
	}	
}

function cardView(card)
{
	const value = `${card[0]}${card[1]}`
	const suit = card[2]

	const image = new URL(`../images/cards/${cardSuits[suit]}/${cardValues[value]}_of_${cardSuits[suit]}.png`, import.meta.url).href
	return {
		image: `url(${image})`,
		visible: true
	}
}

function syncPlayerHands(hands, serverHands)
{
	hands.value = serverHands.map((h) => h.cards.map(cardView))
}

function clearTable()
{
	dealerCards.value = []
	dealerValue.value = 0

	for (const hands of playerHandsSlots)
		hands.value = []

	for (const scores of playerScoresSlots)
		scores.value = []

	for (const bets of playerBetsSlots)
		bets.value = 0

	playerHandStatuses.value = []
}

function stopBetting()
{
	bettingOpen.value = false
	bettingSeconds.value = 0

	if (bettingInterval)
	{
		clearInterval(bettingInterval)
		bettingInterval = null
	}
	if (betTimeout)
	{
		clearTimeout(betTimeout)
		betTimeout = null
	}
}

function updatePlayTime(data)
{
	if (data.isFinished)
	{
		playTime.value = false
		stopPlayTimer()
		return
	}

	playTime.value = Number(data.userId) === Number(user.value.id)
		&& data.activeIndex >= 0
}

async function finishRound(data)
{
	if (!data.isFinished)
		return

	await me()
}

async function applyHandChange(data, slot)
{
	const hands = playerHandsSlots[slot - 1]

	if (data.split)
	{
		const from = data.splitIndex
		const newIndex = data.hands.length - 1
		const source = hands.value[from]

		if (!source || source.length !== 2 || hands.value.length !== newIndex)
		{
			syncPlayerHands(hands, data.hands)
			return
		}

		const moved = source.pop()
		hands.value.push([moved])
		await nextTick()

		await PlayersDraw(hands.value, slot, from, data.hands[from].cards[1])
		await PlayersDraw(hands.value, slot, newIndex, data.hands[newIndex].cards[1])
		return
	}

	const index = data.handIndex
	const updated = data.hands[index]
	const current = hands.value[index]

	if (data.action === 'hand_end')
		return

	if (!updated)
		return

	if (!current || updated.cards.length !== current.length + 1)
	{
		syncPlayerHands(hands, data.hands)
		return
	}

	await PlayersDraw(hands.value, slot, index, updated.cards[updated.cards.length - 1])
}

async function onBlackjackUpdated(data)
{
	if (data.action === 'betting_started')
	{
		clearTable()
		player1bet.value = 0
		player1Coins.value = []
		playTime.value = false
		stopPlayTimer()
		startBettingTimer(data.bettingEndsAt)

		return
	}

	if (data.action === 'round_cancelled')
	{
		stopBetting()
		playTime.value = false
		clearTable()

		return
	}

	if (data.action === 'participants_updated')
	{
		await getRoomParticipants()
		calculatePlayerSlots()
		return
	}

	if (data.action === 'hand_updated' || data.action === 'hand_end')
	{
		if (!user.value?.id)
			await me()

		if (!participants.value.length)
			await getRoomParticipants()

		const slot = getPlayerSlot(data.userId, participants.value, user.value.id)

		if (slot !== null && Array.isArray(data.hands))
		{
			playerScoresSlots[slot - 1].value = data.hands.map((hand) => hand.value)

			if (slot === 1)
				playerHandStatuses.value = data.hands.map(hand => hand.status)

			const totalBet = data.hands.reduce((total, hand) => total + Number(hand.betAmount ?? 0), 0)

			playerBetsSlots[slot - 1].value = totalBet
		}

		if (data.action === 'hand_end')
		{
			if (Array.isArray(data.dealer?.cards))
			{
				await new Promise(resolve => setTimeout(resolve, 10))
				await putDealerCards(data.dealer.cards)
			}

			dealerValue.value = data.dealer?.value ?? 0
		}
		else if (slot !== null)
			await applyHandChange(data, slot)

		updatePlayTime(data)
		await finishRound(data)

		return
	}

	if (data.action === 'room_closed')
	{
		router.push('/black_jack')
		return
	}

	if (data.action !== 'round_started')
		return

	stopBetting()

	if (data.isFinished)
		stopPlayTimer()
	else
		startPlayTimer(data.playEndsAt)

	if (!user.value?.id)
		await me()
	else
		await getRoomParticipants()

	clearTable()

	if (Array.isArray(data.dealer.cards) && data.dealer.cards.length > 0)
	{
		await DealerTurn(data.dealer.cards[0])
		dealerValue.value = data.dealer.value
	}

	for (const hand of data.hands)
	{
		const slot = getPlayerSlot(hand.userId, participants.value, user.value.id)

		if (slot === null)
			continue

		const handIndex = playerHandsSlots[slot - 1].value.length

		playerScoresSlots[slot - 1].value[handIndex] = hand.value
		playerBetsSlots[slot - 1].value += Number(hand.bet ?? hand.betAmount ?? 0)

		if (slot === 1)
			playerHandStatuses.value[handIndex] = hand.status

		await PutPlayersHands(
			playerHandsSlots[slot - 1].value,
			slot,
			handIndex,
			hand.cards)
	}

	const mine = data.hands.find((h) => Number(h.userId) === Number(user.value.id))
	playTime.value = !data.isFinished && mine?.status === 'playing'

	await finishRound(data)
}

// ------------ user control ------------

async function close_game()
{
	try
	{
		const id = route.params.id

		const response = await fetch(`${API_URL}/rooms/${id}`,
		{
			method: 'DELETE',
			credentials: 'include',
		})
		
		if (!response.ok)
		{
			console.error('delete failed')
			return
		}
		router.push('/black_jack')
	}
	catch(error)
	{
		console.error('network error: ', error)
	}
}

async function leave()
{
	try
	{
		const id = route.params.id

		const response = await fetch(`${API_URL}/rooms/${id}/leave`,
		{
			method: 'POST',
			credentials: 'include',
		})
		
		if (!response.ok)
		{
			const data = await response.json()
			console.error('fail leave: ', data)
			return
		}
		router.push('/black_jack')
	}
	catch(error)
	{
		console.error('network error: ', error)
	}
}

async function becomeGuest()
{
	try
	{
		const id = route.params.id

		const response = await fetch(`${API_URL}/rooms/${id}/becomeGuest`,
		{
			method: 'POST',
			credentials: 'include',
		})
		
		const data = await response.json()
		
		if (!response.ok)
		{
			console.error('Error become guest: ', data)
			return
		}
		
		role.value = data.participant.role
		participant.value = data.participant
		await getRoomParticipants()
	}
	catch(error)
	{
		console.error('network error: ', error)
	}
}

async function becomeSpectator()
{
	try
	{
		const id = route.params.id
		const response = await fetch(`${API_URL}/rooms/${id}/becomeSpectator`,
		{
			method: 'POST',
			credentials: 'include',
		})

		const data = await response.json()

		if (!response.ok)
		{
			console.error('Error become spectator: ', data)
			return
		}
		role.value = data.participant.role
		await getRoomParticipants()
	}
	catch(error)
	{
		console.error('network error: ', error)
	}
}

async function start()
{
	try
	{
		const id = route.params.id
		const response = await fetch(`${API_URL}/round/${id}/start`,
		{
			method: 'POST',
			credentials: 'include',
		})
		
		const data = await response.json()
		
		if (!response.ok)
		{
			console.error('Error start: ', data)
			return
		}
	}
	catch(error)
	{
		console.error('network error: ', error)
	}
}

async function hit()
{
	if (isAnimating.value)
		return
	try
	{
		const id = route.params.id
		const response = await fetch(`${API_URL}/hand/${id}/hit`,
		{
			method: 'POST',
			credentials: 'include',
		})
		
		const data = await response.json()
		
		if (!response.ok)
		{
			console.error('Hit request failed: ', data)
			return
		}
	}
	catch(error)
	{
		console.error('Hit network error:', error)
	}
}

async function double()
{
	if (isAnimating.value)
		return
	try
	{
		const id = route.params.id
		const response = await fetch(`${API_URL}/hand/${id}/double`,
		{
			method: 'POST',
			credentials: 'include',
		})
		
		const data = await response.json()
		
		if (!response.ok)
		{
			console.error('Double request failed', data)
			return
		}
	}
	catch (error)
	{
		console.error('Double network error:', error)
	}
}

async function split()
{
	if (isAnimating.value)
		return
	try
	{
		const id = route.params.id
		const response = await fetch(`${API_URL}/hand/${id}/split`,
		{
			method: 'POST',
			credentials: 'include',
		})

		const data = await response.json()	

		if (!response.ok)
		{
			console.error('Split failed request', data)
			return
		}
	}
	catch(error)
	{
		console.error('Split network error:', error)
	}
}

async function stay()
{
	try
	{
		const id = route.params.id
		const response = await fetch(`${API_URL}/hand/${id}/stay`,
		{
			method: 'POST',
			credentials: 'include',
		})

		const data = await response.json()

		if (!response.ok)
		{
			console.error('Stay request failed', data)
			return
		}
	}
	catch(error)
	{
		console.error('Stay network error:', error)
	}
}

async function me()
{
	try
	{
		const id = route.params.id
		const response = await fetch(`${API_URL}/rooms/${id}/me`,
		{
			method: 'GET',
			credentials: 'include',
		})

		const data = await response.json()
		
		if (!response.ok)
		{
			console.error('recover users failed: ', data)
			router.replace('/login')
			return false
		}

		participant.value = data.participant
		role.value = data.participant.role
		user.value = data.user
		profilePicture.value = getAvatarUrl(data.user.avatar)
		
		await getRoomParticipants()
	}
	catch(error)
	{
		console.error('recover user network error:', error)
		return false
	}
	return true
}
	
</script>






<template>
	<Side_nav/>
	<Side_nav_game/>

	<div class="auth">
		<button v-if="role === 'host'" class="confirm" @click="start" >{{ $t('blackjackGame.start') }} </button>
		<button v-if="role === 'spectator'" class="confirm" @click="becomeGuest" >{{ $t('blackjackGame.play') }} </button>
		<button v-if="role === 'guest' || role === 'host'" class="close" @click="becomeSpectator" >{{ $t('blackjackGame.spectate') }} </button>
		<button class="confirm" @click="showInvite = true" >{{ $t('common.invite') }} </button>
		<button class="close" @click="leave" >{{ $t('common.leave') }} </button>
		<button v-if="role === 'host'" class="delete" @click="close_game" >{{ $t('blackjackGame.closeGame') }} </button>
	</div>

	<div v-if="showInvite" class="overlay">
		<div class="popup">
			<button @click="showInvite = false">{{ $t('common.close') }}</button>
			<h2>{{ $t('blackjackGame.inviteFriends') }}</h2>
	
			<div class="friends_list">
				<div class="friend"
					v-for="friend in friendList"
					:key="friend[1]">
					<router-link class="user" :to="`/users_profile/${friend[1]}`">
						<div class="pp" :style="{backgroundImage: `url(${friend[2]})`}"></div>
						<p>{{ friend[0] }}</p>
					</router-link>
					<button class="invite" @click="sendInvite(friend[1])">{{ $t('common.invite') }}</button>
				</div>
			</div>
		</div>
	</div>

	<div class="board" :style="{backgroundImage: `url(${carpet})`}">
		<div class="timer" v-if="bettingSeconds != 0">
			<h2>{{ $t('blackjackGame.bettingTime') }}</h2>
			<h1>{{ bettingSeconds }}</h1>
		</div>

		<div :style="{transform: 'translate(-50%, 80px)'}" class="timer" v-if="playTimer != 0">
			<h2>{{ $t('blackjackGame.playingTime') }}</h2>
			<h1>{{ playTimer }}</h1>
		</div>

		<div class="dealer">
			<h3>{{ $t('blackjackGame.dealer') }}</h3>
			<TransitionGroup class="dealer-cards" tag="div" name="dealer-cards-anim">
				<div
					v-for="(card, index) in dealerCards"
					:key="index"
					class="dealer-card-list"
					:class="{ 'card-hidden': !card.visible }"
					:style="{backgroundImage: card.image}"
				></div>
			</TransitionGroup>
			<p>{{ dealerValue }}</p>
		</div>



		<Transition name="player1-anim" v-if="playersBySlot[0]">
			<div
				class="player1"
				:class="{ 'lowered': !bettingOpen }">
				<div class="profile">
					<router-link to="/profile">
						<div class="pp" :style="{ backgroundImage: `url(${profilePicture})` }"></div>
						<div>
							<h2>{{ playersBySlot[0]?.user?.username }}</h2>
							<p>{{ playersBySlot[0]?.user?.wallet?.balance ?? 0 }} ₳</p>
						</div>
					</router-link>
				</div>
	
				<div class="player1-cards">
					<TransitionGroup
						tag="div" name="player1-cards-anim"
						v-for="(hand, handIndex) in player1Hands"
						:key="handIndex"
						class="player1-hand"
						:class="`player1-hand-${handIndex}`"
					>
					<p
						key="handscore"
						:class=
						"{
							playing: playerHandStatuses[handIndex] === 'playing',
							finished: playerHandStatuses[handIndex] === 'blackjack' || playerHandStatuses[handIndex] === 'stay' && player1Scores[handIndex] <= 21,
							busted: player1Scores[handIndex] > 21
						}"
					>
					{{ player1Scores[handIndex] ?? 0 }}
					</p>
						<div
							v-for="(card, index) in hand"
							:key="index"
							class="player1-card-list"
							:class="{ 'card-hidden': !card.visible }"
							:style="{ left: `calc(50% - 31.5px + ${(index - (hand.length - 1) / 2) * 10}px)`, top: `${index * 18 + 18}px`, backgroundImage: card.image}"
						></div>
					</TransitionGroup>
				</div>
	
				<div class="player1-bet">
					<p>{{ player1bet }}</p>
	
					<div class="player1-coins">
						<div
							v-for="(coin, index) in player1Coins"
							:key="index"
							class="player1-bet-list"
							:style="{ backgroundImage: coin.image, ...getCoinPosition(index, 23) }"
						></div>
					</div>
				</div>
			</div>
		</Transition>



		<div class="player2 players" v-if="playersBySlot[1]">
			<div class="profile">
				<router-link :to="`/users_profile/${playersBySlot[1]?.user?.id}`">
					<div class="pp" :style="{ backgroundImage: `url(${getAvatarUrl(playersBySlot[1]?.user?.avatar)})` }"></div>
					<div>
						<h2>{{ playersBySlot[1]?.user?.username }}</h2>
						<p>{{ playersBySlot[1]?.user?.wallet?.balance ?? 0 }} ₳</p>
					</div>
				</router-link>
			</div>

			<div class="players-cards">
				<TransitionGroup
					tag="div" name="players-cards-anim"
					v-for="(hand, handIndex) in player2Hands"
					:key="handIndex"
					class="players-hand"
					:class="`player2-hand-${handIndex}`">
					<p key="handsocre">{{ player2Scores[handIndex] ?? 0 }}</p>
					<div
						v-for="(card, index) in hand"
						:key="index"
						class="players-card-list"
						:class="{ 'card-hidden': !card.visible }"
						:style="{ left: `calc(50% - 23px + ${(index - (hand.length - 1) / 2) * 7}px)`, top: `${index * 14 + 18}px`, backgroundImage: card.image}"
					></div>
				</TransitionGroup>
			</div>

			<div class="players-bet">
				<p>{{ player2bet }}</p>

				<div class="players-coins">
					<div
						v-for="(coin, index) in player2Coins"
						:key="index"
						class="players-bet-list"
						:style="{ backgroundImage: coin.image, ...getCoinPosition(index, 14) }"
					></div>
				</div>
			</div>
		</div>



		<div class="player3 players" v-if="playersBySlot[2]">
			<div class="profile">
				<router-link :to="`/users_profile/${playersBySlot[2]?.user?.id}`">
					<div class="pp" :style="{ backgroundImage: `url(${getAvatarUrl(playersBySlot[2]?.user?.avatar)})` }"></div>
					<div>
						<h2>{{ playersBySlot[2]?.user?.username }}</h2>
						<p>{{ playersBySlot[2]?.user?.wallet?.balance ?? 0 }} ₳</p>
					</div>
				</router-link>
			</div>

			<div class="players-cards">
				<TransitionGroup
					tag="div" name="players-cards-anim"
					v-for="(hand, handIndex) in player3Hands"
					:key="handIndex"
					class="players-hand"
					:class="`player3-hand-${handIndex}`">
					<p key="handsocre">{{ player3Scores[handIndex] ?? 0 }}</p>
					<div
						v-for="(card, index) in hand"
						:key="index"
						class="players-card-list"
						:class="{ 'card-hidden': !card.visible }"
						:style="{ left: `calc(50% - 23px + ${(index - (hand.length - 1) / 2) * 7}px)`, top: `${index * 14 + 18}px`, backgroundImage: card.image}"
					></div>
				</TransitionGroup>
			</div>

			<div class="players-bet">
				<p>{{ player3bet }}</p>

				<div class="players-coins">
					<div
						v-for="(coin, index) in player3Coins"
						:key="index"
						class="players-bet-list"
						:style="{ backgroundImage: coin.image, ...getCoinPosition(index, 14) }"
					></div>
				</div>
			</div>
		</div>



		<div class="player4 players" v-if="playersBySlot[3]">
			<div class="profile">
				<router-link :to="`/users_profile/${playersBySlot[3]?.user?.id}`">
					<div class="pp" :style="{ backgroundImage: `url(${getAvatarUrl(playersBySlot[3]?.user?.avatar)})` }"></div>
					<div>
						<h2>{{ playersBySlot[3]?.user?.username }}</h2>
						<p>{{ playersBySlot[3]?.user?.wallet?.balance ?? 0 }} ₳</p>
					</div>
				</router-link>
			</div>

			<div class="players-cards">
				<TransitionGroup
					tag="div" name="players-cards-anim"
					v-for="(hand, handIndex) in player4Hands"
					:key="handIndex"
					class="players-hand"
					:class="`player4-hand-${handIndex}`">
					<p key="handsocre">{{ player4Scores[handIndex] ?? 0 }}</p>
					<div
						v-for="(card, index) in hand"
						:key="index"
						class="players-card-list"
						:class="{ 'card-hidden': !card.visible }"
						:style="{ left: `calc(50% - 23px + ${(index - (hand.length - 1) / 2) * 7}px)`, top: `${index * 14 + 18}px`, backgroundImage: card.image}"
					></div>
				</TransitionGroup>
			</div>

			<div class="players-bet">
				<p>{{ player4bet }}</p>

				<div class="players-coins">
					<div
						v-for="(coin, index) in player4Coins"
						:key="index"
						class="players-bet-list"
						:style="{ backgroundImage: coin.image, ...getCoinPosition(index, 14) }"
					></div>
				</div>
			</div>
		</div>



		<div class="player5 players" v-if="playersBySlot[4]">
			<div class="profile">
				<router-link :to="`/users_profile/${playersBySlot[4]?.user?.id}`">
					<div class="pp" :style="{ backgroundImage: `url(${getAvatarUrl(playersBySlot[4]?.user?.avatar)})` }"></div>
					<div>
						<h2>{{ playersBySlot[4]?.user?.username }}</h2>
						<p>{{ playersBySlot[4]?.user?.wallet?.balance ?? 0 }} ₳</p>
					</div>
				</router-link>
			</div>

			<div class="players-cards">
				<TransitionGroup
					tag="div" name="players-cards-anim"
					v-for="(hand, handIndex) in player5Hands"
					:key="handIndex"
					class="players-hand"
					:class="`player5-hand-${handIndex}`">
					<p key="handsocre">{{ player5Scores[handIndex] ?? 0 }}</p>
					<div
						v-for="(card, index) in hand"
						:key="index"
						class="players-card-list"
						:class="{ 'card-hidden': !card.visible }"
						:style="{ left: `calc(50% - 23px + ${(index - (hand.length - 1) / 2) * 7}px)`, top: `${index * 14 + 18}px`, backgroundImage: card.image}"
					></div>
				</TransitionGroup>
			</div>

			<div class="players-bet">
				<p>{{ player5bet }}</p>

				<div class="players-coins">
					<div
						v-for="(coin, index) in player5Coins"
						:key="index"
						class="players-bet-list"
						:style="{ backgroundImage: coin.image, ...getCoinPosition(index, 14) }"
					></div>
				</div>
			</div>
		</div>



		<div ref="drawPile" class="draw_pile"></div>
		<div ref="Draw" class="draw"></div>
		
		<div v-if="bettingOpen" class="bet">
			<button class="value1" @click="AddtoBet(1, $event)"></button>
			<button class="value2" @click="AddtoBet(2, $event)"></button>
			<button class="value5" @click="AddtoBet(5, $event)"></button>
			<button class="value10" @click="AddtoBet(10, $event)"></button>
			<button class="value20" @click="AddtoBet(20, $event)"></button>
			<button class="value50" @click="AddtoBet(50, $event)"></button>
			<button class="value100" @click="AddtoBet(100, $event)"></button>
		</div>
	</div>

	<div v-if="bettingOpen" class="play">
		<button class="normal" @click="clearBet" >{{ $t('blackjackGame.clearBet') }}</button>
	</div>



	<div v-if="!bettingOpen" class="play">
		<button :class="{normal: !isAnimating, grayish: isAnimating}" @click="double" >{{ $t('blackjackGame.double') }}</button>
		<button :class="{normal: !isAnimating, grayish: isAnimating}" @click="hit" >{{ $t('blackjackGame.hit') }}</button>
		<button :class="{normal: !isAnimating, grayish: isAnimating}" @click="stay" >{{ $t('blackjackGame.stay') }}</button>
		<button :class="{normal: !isAnimating, grayish: isAnimating}" @click="split" >{{ $t('blackjackGame.split') }}</button>
	</div>
</template>






<style scoped>

div.game-error {
	position: fixed;
	top: 20px;
	left: 50%;
	transform: translateX(-50%);
	z-index: 2000;

	display: flex;
	align-items: center;
	gap: 15px;

	padding: 12px 18px;

	background-color: #8b0000;
	color: white;

	border-radius: 6px;
	box-shadow: 0 2px 8px #00000066;
}

div.game-error button {
	padding: 6px 10px;

	border: none;
	border-radius: 4px;

	cursor: pointer;
}

div.auth {
	position: fixed;
	right: 10px;
	bottom: 10px;

	width: 95px;

	display: flex;
	flex-direction: column;
	gap: 20px;

	z-index: 1001;
}

div.auth button {
	display: block;

	padding: 10px;
	
	text-decoration: none;
	text-align: left;
	
	font-family: inherit;
	font-size: inherit;

	border: none;
	cursor: pointer;

	border-radius: 6px;
}

div.auth button.close {
		background-color: #202020;
		color: white;
}

div.auth button.close:hover {
	background-color: #4c4c4c;
	transition: 0.2s;
}

div.auth button.confirm {
		background-color: white;
		color: black;
}

div.auth button.confirm:hover {
	background-color: #979797;
	transition: 0.2s;
}

div.auth button.delete {
	background-color: rgb(255, 0, 0);
	color: white;
}

div.auth button.delete:hover {
	background-color: rgb(170, 1, 1);
	transition: 0.2s;
}



div.overlay {
	position: fixed;
	
	top: 0px;
	left: 0px;

	z-index: 1000;
}

div.popup {
	padding: 10px;

	max-width: 450px;
	min-width: 320px;
	max-height: 300px;

	background-color: #383838CC;
	color: white;

	position: relative;

	border-radius: 6px;
}

div.popup button {
	position: absolute;

	top: 10px;
	right: 10px;

	background-color: #202020CC;
	color: white;

	border: none;
	cursor: pointer;

	padding: 8px 12px;

	border-radius: 6px;
}

div.popup h2 {
	margin: 0;
	text-align: center;
	margin-bottom: 20px;
	font-size: 25px;
}

div.friends_list {
	display: flex;
	flex-direction: column;
	gap: 10px;

	max-height: 250px;

	overflow-y: auto;

		border-radius: 6px;
}

div.friend {
	background-color: #202020CC;

	width: 100% - 10px;

	padding: 3px 3px 3px;

	border-radius: 6px;

	position: relative;
}

div.friend a.user {
	display: flex;
	gap: 5px;

	text-decoration: none;
	color: white;
}

div.friend div.pp {
	background-image: url("../images/profile_picture.webp");
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	width: 32px;
	height: 32px;

	border-radius: 50%;

	margin: 0;
}

div.friend button {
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

	background-color: #FFFFFFCC;
		color: black;
}

div.friend button:hover {
	background-color: #979797;
	transition: 0.2s;
}

div.friend p {
	margin: 0;
	margin-top: 7px;
}



div.board {
	background-image: url("../images/cyan_carpet.webp");
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	margin-left: 115px;
	margin-right: 115px;

	height: 785px;
	width: 1674px;

		border-radius: 6px;

	position: relative;
}

h3 {
	color: white;
	text-align: center;
	margin: 0 0 15px 0;

	font-size: 20px;
}

p {
	color: white;
}



div.timer {
	position: absolute;

	top: 135px;
	left: 50%;
	transform: translateX(-50%);

	color: #FFFFFFCC;
	text-align: center;
}

div.timer h2 {
	font-size: 40px;

	margin: 0;
}

div.timer h1 {
	font-size: 100px;
	transform: translateY(-20px);

	margin: 0;
}






div.dealer {
	position: absolute;

	top: 20px;
	left: 50%;
	transform: translate(-50%, 0);
}

div.dealer-cards {
	display: flex;
	justify-content: center;
	gap: 10px;
}

div.dealer div.dealer-card-list {
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	height: 88px; /* 63 x 5 */
	width: 63px; /* 88 x 5 */

		border-radius: 6px;

	padding: 0;
}

div.dealer div.card-hidden {
	visibility: hidden;
}

div.dealer-cards-anim-move {
		transition: transform 0.6s ease-out;
}

div.dealer p {
	margin: 5px;
	
	text-align: center;
	font-size: 20px;
}






div.player1 {
	position: absolute;

	bottom: 100px;
	left: 50%;
	transform: translate(-50%, 0);

	height: 360px;
	width: 530px;

	transition: bottom 0.5s ease;
}

div.lowered {
	bottom: 20px;
}



div.profile a {
	text-decoration: none;
	color: white;
	justify-content: center;

	display: flex;
	gap: 10px;

	margin-bottom: 10px;
}

div.profile h2 {
	margin: 0;
	font-size: 20px;
}

div.profile p {
	margin: 0;

	color: white;
}

div.profile div.pp {
	background-image: url("../images/profile_picture.webp");
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	width: 50px;
	height: 50px;

		border-radius: 50%;
}



div.player1-cards {
	display: flex;
	gap: 10px;

	justify-content: center;
}

div.player1-hand {
	position: relative;

	width: 120px;
}

div.player1-hand p {
	margin: 0;

	text-align: center;

	color: white;
	background-color: #979797;

}

div.player1-hand p.playing {
	background-color: orange;
}

div.player1-hand p.busted {
	background-color: red;
}

div.player1-hand p.finished {
	background-color: rgb(0, 50, 255);
}

div.player1 div.player1-card-list {
	position: absolute;

	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	height: 88px;
	width: 63px;

		border-radius: 6px;
}

div.player1 div.card-hidden {
	visibility: hidden;
}

.player1-cards-anim-move {
		transition: transform 0.6s ease-out;
}



div.player1 div.player1-bet {
	position: absolute;

	width: 85px;
	height: 90px;

	left: 0;
	right: 0;
	margin-left: auto;
	margin-right: auto;

	bottom: 0;

	border-radius: 6px;

	border-style: solid;
	border-width: 3px;
	border-color: white;
}

div.player1 div.player1-bet p {
	margin: 0;
	padding: 2px;
}

div.player1 div.player1-coins {
		position: absolute;

		left: 50%;
		top: 50%;
}

div.player1 div.player1-bet-list {
	position: absolute;

	width: 25px;
	max-width: 25px;
	aspect-ratio: 1 / 1;

	cursor: pointer;
	border: none;
	border-radius: 50%;

	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	transform: translate(-50%, -50%);
}



div.player2 {
	bottom: 130px;
	left: 200px;
}

div.player3 {
	bottom: 130px;
	right: 200px;
}

div.player4 {
	top: 50px;
	left: 30px;
}

div.player5 {
	top: 50px;
	right: 30px;
}



div.players {
	position: absolute;

	height: 295px;
	width: 360px;
}

div.players-cards {
	display: flex;
	gap: 10px;

	justify-content: center;
}

div.players-hand {
	position: relative;

	width: 80px;
}

div.players-hand p {
	margin: 0;

	text-align: center;

	color: white;
	background-color: #979797;

}

div.players div.players-card-list {
	position: absolute;

	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	height: 66px; 
	width: 48px;

		border-radius: 6px;
}

div.players div.card-hidden {
	visibility: hidden;
}

.players-cards-anim-move {
		transition: transform 0.6s ease-out;
}






div.players div.players-bet {
	position: absolute;

	width: 65px;
	height: 70px;

	left: 0;
	right: 0;
	margin-left: auto;
	margin-right: auto;

	bottom: 0;

	border-radius: 6px;

	border-style: solid;
	border-width: 3px;
	border-color: white;
}

div.players div.players-bet p {
	margin: 0;
	padding: 2px;
}

div.players div.players-coins {
		position: absolute;

		left: 50%;
		top: 50%;
}

div.players div.players-bet-list {
	position: absolute;

	width: 15px;
	max-width: 15px;
	aspect-ratio: 1 / 1;

	cursor: pointer;
	border: none;
	border-radius: 50%;

	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	transform: translate(-50%, -50%);
}






div.draw_pile {
	background-image: url("../images/cards/Card_Back.png");
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	height: 88px;
	width: 63px;

		border-radius: 6px;

	position: absolute;
	top: 30px;
	right: 450px;

	transform: rotate(30deg);
}

div.draw {
	background-image: url("../images/cards/Card_Back.png");
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	height: 88px;
	width: 63px;

		border-radius: 6px;

	position: absolute;
	top: 30px;
	right: 450px;

	opacity: 0;
	pointer-events: none;
}






div.bet {
	position: absolute;
	display: flex;
	justify-content: center;
	gap: 20px;

	bottom: 10px;
	left: 50%;
	transform: translate(-50%, 0);
}

div.bet button {
	width: 80px;
	max-width: 80px;
	aspect-ratio: 1 / 1;

	cursor: pointer;
	border: none;
	border-radius: 50%;

	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	background-color: transparent;
}

div.put_bet {
	position: fixed;

	aspect-ratio: 1 / 1;
	
	border-radius: 50%;
	
	pointer-events: none;

	opacity: 0;

	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;
}






div.bet button.value1 {
	background-image: url("../images/coins/Coins_of_1.png");
}

div.bet button.value2 {
	background-image: url("../images/coins/Coins_of_2.png");
}

div.bet button.value5 {
	background-image: url("../images/coins/Coins_of_5.png");
}

div.bet button.value10 {
	background-image: url("../images/coins/Coins_of_10.png");
}

div.bet button.value20 {
	background-image: url("../images/coins/Coins_of_20.png");
}

div.bet button.value50 {
	background-image: url("../images/coins/Coins_of_50.png");
}

div.bet button.value100 {
	background-image: url("../images/coins/Coins_of_100.png");
}






div.play {
	margin-left: 135px;
	margin-top: 10px;
	margin-right: 135px;

	width: 1674px;

	display: flex;
	justify-content: center;
		gap: 20px;
}

div.play button {
	display: block;
	
	padding: 30px;
		width: 300px;
	
	text-decoration: none;
	text-align: center;
	
	font-family: inherit;
	font-size: 25px;

		border: none;

		border-radius: 6px;
}

button.normal {
		background-color: #383838;
		color: white;

		cursor: pointer;
}

button.normal:hover {
	background-color: #4e4e4e;
	transition: 0.2s;
}

button.white {
		background-color: white;
		color: black;
}

button.white:hover {
	background-color: #979797;
	transition: 0.2s;
}

button.red {
	background-color: rgb(255, 0, 0);
	color: white;
}

button.red:hover {
	background-color: rgb(170, 1, 1);
	transition: 0.2s;
}

button.green {
	background-color: rgb(8, 170, 8);
	color: black;
}

button.green:hover {
	background-color: rgb(1, 120, 1);
	transition: 0.2s;
}

button.grayish {
	background-color: gray;
	color: rgb(65, 65, 65);

	cursor: not-allowed;
}



@media screen and (max-width: 800px) {
	div.auth {
		padding: 10px;
		right: 0;
		bottom: 0;

			background-color: #383838;

		border-radius: 6px;
	}

	div.overlay {
		left: 10px;
	}

	div.board {
		margin-left: 10px;
		margin-right: 10px;
	}

	div.play {
		margin-left: 10px;
		margin-right: 10px;
	}
}
</style>