<script setup>
import Side_nav from '@/pages/components/Side_nav.vue'
import Username from '@/pages/components/User.vue'
import Title from '@/pages/components/Title.vue'

</script>

<template>
	<Side_nav/>
	<Username/>
	<Title/>

	<main>
		<div class="sections">
			<div class="image">
				<div class="logo">
					<div class="card1"></div>
					<div class="card2"></div>
	
					<div class="coin1"></div>
					<div class="coin2"></div>
					<div class="coin3"></div>
				</div>
			</div>

			<div class="text">
				<h2>{{ $t('home.playTitle') }}</h2>
				<p>
					{{ $t('home.playText') }}
				</p>

				<router-link to="/black_jack">{{ $t('home.playLink') }}</router-link>
			</div>
		</div>

		<div class="sections">
			<div class="text">
				<h2>{{ $t('home.friendsTitle') }}</h2>
				<p>
					{{ $t('home.friendsText') }}
				</p>

				<router-link to="/friends">{{ $t('home.friendsLink') }}</router-link>
			</div>

			<div class="image">
				<div class="friend"></div>
			</div>
		</div>
	</main>
</template>

<style scoped>
main {
	margin-left: 155px;
	margin-top: 100px;
	margin-right: 40px;
}

div.sections {
	display: flex;
	gap: 30px;

	padding: 30px;
	margin-top: 30px;

	background-color: #383838;
	border-radius: 6px;
}

div.image {
	width: 100%;

	display: flex;
	justify-content: center;
}

div.logo {
	position: relative;

	width: 240px;
	height: 300px;
}

div.card1 {
	background-image: url("../images/cards/Hearts/Ace_of_Hearts.png");
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;
	
	height: 264px; 
	width: 189px;
	
	border-radius: 6px;

	position: absolute;

	rotate: -5deg;

	top: 0px;
	left: 0px;
}

div.card2 {
	background-image: url("../images/cards/Spades/Jack_of_Spades.png");
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	height: 264px;
	width: 189px;

	border-radius: 6px;

	position: absolute;

	rotate: 10deg;
	
	top: 5px;
	left: 25px;
}

div.coin1 {
	background-image: url("../images/coins/Coins_of_5.png");
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;
	background-color: transparent;

	width: 85px;
	max-width: 85px;
	aspect-ratio: 1 / 1;

	border-radius: 50%;

	position: absolute;

	top: 230px;
	left: 100px;
}

div.coin2 {
	background-image: url("../images/coins/Coins_of_10.png");
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;
	background-color: transparent;

	width: 90px;
	max-width: 90px;
	aspect-ratio: 1 / 1;

	border-radius: 50%;

	position: absolute;

	top: 230px;
	left: 170px;
}

div.coin3 {
	background-image: url("../images/coins/Coins_of_100.png");
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;
	background-color: transparent;

	width: 100px;
	max-width: 100px;
	aspect-ratio: 1 / 1;

	border-radius: 50%;

	position: absolute;

	top: 160px;
	left: 125px;
}



div.friend {
	background-image: url("../images/friends_image.png");
	background-size: cover;
	background-position: center;
	background-repeat: no-repeat;

	width: 310px;
	height: 300px;
}

div.text {
	text-align: center;

	color: white;

	width: 100%;
}

div.text h2 {
	font-size: 45px;
	margin: 0;
}

div.text p {
	font-size: 30px;
	margin-bottom: 35px;
}

div.text a {
	font-size: 35px;
	text-decoration: none;

	color: white;
	background-color: #202020;

	padding: 15px;

	border-radius: 6px;
}

div.text a:hover {
	background-color: #4c4c4c;
	transition: 0.2s;
}



@media screen and (max-width: 800px) {
	div.sections {
		flex-direction: column;
	}

	main {
		margin: 0;
	}
}
</style>