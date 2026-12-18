	/*
	|--------------------------------------------------------------------------
	| Routes file
	|--------------------------------------------------------------------------
	| 1. Public        : login et inscription (limités)
	| 2. Session       : tout ce que l'application web appelle (middleware.auth)
	| 3. API publique  : /api/*, en-tête X-API-Key, limites de requêtes
	|--------------------------------------------------------------------------
	*/

	import router from '@adonisjs/core/services/router'
	import { middleware } from '#start/kernel'
	import { apiThrottle, ipThrottle, loginThrottle, signupThrottle } from './limiter.js'

	import SessionController from '#controllers/sessionController'
	import UsersController from '#controllers/users_controller'
	import WalletController from '#controllers/wallets_controller'
	import FriendController from '#controllers/friends_controller'
	import FriendRequestController from '#controllers/friend_request_controller'
	import GameRoomController from '#controllers/game_rooms_controller'
	import RoomsParticipantsController from '#controllers/rooms_participants_controller'
	import RoomInviteController from '#controllers/room_invites_controller'
	import InviteRequestController from '#controllers/invite_request_controller'
	import BlackjackRoundController from '#controllers/blackjack_round_controller'
	import BlackjackHandController from '#controllers/blackjack_hand_controller'
	import NotificationsController from '#controllers/notifications_controller'
	import ChatsController from '#controllers/chats_controller'
	import ChatUsersController from '#controllers/chat_users_controller'
	import MessagesController from '#controllers/messages_controller'
	import SocketsController from '#controllers/sockets_controller'

	import ApiProfileController from '#controllers/api/api_profile_controller'
	import ApiFriendsController from '#controllers/api/api_friends_controller'
	import ApiWalletController from '#controllers/api/api_wallet_controller'


	router.where('id', router.matchers.number())


	router.get('/', async () => 'API is working!')
	router.post('/login', [SessionController, 'store']).use(loginThrottle)
	router.post('/users', [UsersController, 'store']).use(signupThrottle)

	router.get('/session', [SessionController, 'show'])

	router.group(() =>
	{
		router.get('/users', [UsersController, 'index'])
		router.get('/users/:id', [UsersController, 'show'])
		router.get('/users/me', [UsersController, 'me'])
		router.put('/users/me', [UsersController, 'update'])
		router.delete('/users/me', [UsersController, 'destroy'])
		router.post('/users/logout', [UsersController, 'logout'])
		router.post('/users/api_key', [UsersController, 'generateApiKey'])

		router.get('/wallets/me', [WalletController, 'me'])
		router.get('/wallets/:id', [WalletController, 'show'])

		router.get('/friends/search', [FriendController, 'search_friends'])
		router.get('/friends/me', [FriendController, 'me'])
		router.post('/friends', [FriendController, 'store'])
		router.put('/friends/:id/block', [FriendController, 'toggleBlock'])
		router.delete('/friends/:id', [FriendController, 'destroy'])
		router.get('/friends_request/me', [FriendRequestController, 'me'])
		router.post('/friends_request', [FriendRequestController, 'store'])

		router.get('/rooms', [GameRoomController, 'index'])
		router.post('/rooms', [GameRoomController, 'store'])
		router.get('/rooms/:id', [GameRoomController, 'show'])
		router.delete('/rooms/:id', [GameRoomController, 'destroy'])
		router.post('/rooms/:id/join', [GameRoomController, 'join'])
		router.post('/rooms/:id/leave', [GameRoomController, 'leave'])
		router.get('/rooms/:id/me', [GameRoomController, 'me'])
		router.get('/rooms/:id/participant', [RoomsParticipantsController, 'show'])
		router.post('/rooms/:id/becomeGuest', [GameRoomController, 'becomeGuest'])
		router.post('/rooms/:id/becomeSpectator', [GameRoomController, 'becomeSpectator'])

		router.post('/round/:id/start', [BlackjackRoundController, 'start'])
		router.post('/round/:id/bet', [BlackjackRoundController, 'bet'])
		router.get('/round/:id/current', [BlackjackRoundController, 'current'])

		router.post('/hand/:id/hit', [BlackjackHandController, 'hit'])
		router.post('/hand/:id/double', [BlackjackHandController, 'double'])
		router.post('/hand/:id/stay', [BlackjackHandController, 'stay'])
		router.post('/hand/:id/split', [BlackjackHandController, 'split'])

		router.get('/invites', [RoomInviteController, 'index'])
		router.post('/invites', [RoomInviteController, 'store'])
		router.get('/invite/:id', [RoomInviteController, 'show'])
		router.get('/invite/me', [RoomInviteController, 'me'])
		router.post('/invite_request', [InviteRequestController, 'store'])
		router.get('/notification/me', [NotificationsController, 'me'])
		router.get('/notification', [NotificationsController, 'index'])
		router.delete('/notification/invite', [NotificationsController, 'destroy_invite'])
		router.delete('/notification/friend', [NotificationsController, 'destroy_friend'])
		router.delete('/notification/:id', [NotificationsController, 'destroy'])

		router.post('/chats/me', [ChatsController, 'me'])
		router.post('/chats', [ChatsController, 'store'])
		router.post('/chat_users/me', [ChatUsersController, 'me'])
		router.post('/chat_users', [ChatUsersController, 'store'])
		router.post('/messages/me', [MessagesController, 'me'])
		router.post('/messages/chat', [MessagesController, 'chat'])
		router.post('/messages', [MessagesController, 'store'])

		router.post('/socket/ticket', [SocketsController, 'ticket'])
	}).use(middleware.auth())


	router.group(() =>
	{
		router.get('/profile', [ApiProfileController, 'show'])
		router.put('/profile', [ApiProfileController, 'update'])

		router.get('/wallet', [ApiWalletController, 'show'])

		router.get('/friends', [ApiFriendsController, 'index'])
		router.delete('/friends/:id', [ApiFriendsController, 'destroy'])
	})
		.prefix('/api')
		.use([ipThrottle, middleware.apiKey(), apiThrottle])