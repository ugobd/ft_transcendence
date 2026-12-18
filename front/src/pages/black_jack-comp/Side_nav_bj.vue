<script setup>
import { ref } from 'vue'

const showTuto = ref(false)
const showRules = ref(false)

const showSNav = ref(false)

function toggleSNav()
{
	showSNav.value = !showSNav.value
}
</script>

<template>
    <button @click="toggleSNav" class="open_snav" :class="{ bopen: showSNav }">
		{{ showSNav ? '=>' : '<=' }}
	</button>

	<nav :class="{ open: showSNav }">
		<ul>
			<li>
				<button @click="showTuto = true">
					{{ $t('blackjackSideNav.tutorial') }}
				</button>
			</li>
			<li>
				<button @click="showRules = true">
					{{ $t('blackjackSideNav.rules') }}
				</button>
			</li>
		</ul>
	</nav>

	<div v-if="showTuto" class="overlay">
        <div class="popup">
            <button class="close" @click="showTuto = false">
                {{ $t('common.close') }}
            </button>

			<h2>{{ $t('blackjackSideNav.tutorialText0') }}</h2>
			<p>{{ $t('blackjackSideNav.tutorialText1') }}</p>

			<h3>{{ $t('blackjackSideNav.tutorialText2') }}</h3>
			<p>
				<b>{{ $t('blackjackSideNav.tutorialText3') }}</b><br>
				{{ $t('blackjackSideNav.tutorialText4') }}<br>
				<b>{{ $t('blackjackSideNav.tutorialText5') }}</b>
				{{ $t('blackjackSideNav.tutorialText6') }}<br>
				<b>{{ $t('blackjackSideNav.tutorialText7') }}</b>
				{{ $t('blackjackSideNav.tutorialText8') }}
				<br><br>
				{{ $t('blackjackSideNav.tutorialText9') }}
				<br><br>
				{{ $t('blackjackSideNav.tutorialText10') }}
				<br><br>
				{{ $t('blackjackSideNav.tutorialText11') }}
				<br><br>
				<b>{{ $t('blackjackSideNav.tutorialText12') }}</b><br>
				{{ $t('blackjackSideNav.tutorialText13') }}
				<br><br>
				{{ $t('blackjackSideNav.tutorialText14') }}
			</p>

			<h3>{{ $t('blackjackSideNav.tutorialText15') }}</h3>
			<p>
				{{ $t('blackjackSideNav.tutorialText16') }}<br>
				<b>{{ $t('blackjackSideNav.tutorialText17') }}</b>
				{{ $t('blackjackSideNav.tutorialText18') }}<br>
				<b>{{ $t('blackjackSideNav.tutorialText19') }}</b>
				{{ $t('blackjackSideNav.tutorialText20') }}<br>
				<b>{{ $t('blackjackSideNav.tutorialText21') }}</b>
				{{ $t('blackjackSideNav.tutorialText22') }}
				<br><br>
				{{ $t('blackjackSideNav.tutorialText23') }}
			</p>

			<h3>{{ $t('blackjackSideNav.tutorialText24') }}</h3>
			<p>
				{{ $t('blackjackSideNav.tutorialText25') }}
				{{ $t('blackjackSideNav.tutorialText26') }}<br>
				<b>{{ $t('blackjackSideNav.tutorialText27') }}</b><br>
				<b>{{ $t('blackjackSideNav.tutorialText28') }}</b><br>
				<b>{{ $t('blackjackSideNav.tutorialText29') }}</b><br>
				<b>{{ $t('blackjackSideNav.tutorialText30') }}</b><br>
				<b>{{ $t('blackjackSideNav.tutorialText31') }}</b><br>
				<b>{{ $t('blackjackSideNav.tutorialText32') }}</b><br>
				<b>{{ $t('blackjackSideNav.tutorialText33') }}</b>
				<br><br>
				{{ $t('blackjackSideNav.tutorialText34') }}
				<br><br>
				{{ $t('blackjackSideNav.tutorialText35') }}
			</p>

			<h3>{{ $t('blackjackSideNav.tutorialText36') }}</h3>
			<p>
				{{ $t('blackjackSideNav.tutorialText37') }}
				<br><br>
				{{ $t('blackjackSideNav.tutorialText38') }}
				<br><br>
				{{ $t('blackjackSideNav.tutorialText39') }}<br>
				<b>{{ $t('blackjackSideNav.tutorialText40') }}</b>
				{{ $t('blackjackSideNav.tutorialText41') }}<br>
				<b>{{ $t('blackjackSideNav.tutorialText42') }}</b>
				{{ $t('blackjackSideNav.tutorialText43') }}<br>
				<b>{{ $t('blackjackSideNav.tutorialText44') }}</b>
				{{ $t('blackjackSideNav.tutorialText45') }}<br>
				<b>{{ $t('blackjackSideNav.tutorialText46') }}</b>
				{{ $t('blackjackSideNav.tutorialText47') }}
				<br><br>
				{{ $t('blackjackSideNav.tutorialText48') }}
				<br><br>
				<b>{{ $t('blackjackSideNav.tutorialText49') }}</b>
			</p>

        </div>
    </div>

	<div v-if="showRules" class="overlay">
        <div class="popup">
            <button class="close" @click="showRules = false">
                {{ $t('common.close') }}
            </button>
			<h2>{{ $t('blackjackSideNav.rulesText1') }}</h2>

			<h3>{{ $t('blackjackSideNav.rulesText2') }}</h3>
			<p>
				{{ $t('blackjackSideNav.rulesText3') }}
				{{ $t('blackjackSideNav.rulesText4') }}
			</p>

			<h3>{{ $t('blackjackSideNav.rulesText5') }}</h3>
			<p>
				<b>{{ $t('blackjackSideNav.rulesText6') }}</b>
				<b>{{ $t('blackjackSideNav.rulesText7') }}</b>
				<b>{{ $t('blackjackSideNav.rulesText8') }}</b>
			</p>

			<h3>{{ $t('blackjackSideNav.rulesText9') }}</h3>
			<p>
				{{ $t('blackjackSideNav.rulesText10') }}
				{{ $t('blackjackSideNav.rulesText11') }}
				{{ $t('blackjackSideNav.rulesText12') }}
				{{ $t('blackjackSideNav.rulesText13') }}
				{{ $t('blackjackSideNav.rulesText14') }}
			</p>

			<h3>{{ $t('blackjackSideNav.rulesText15') }}</h3>
			<p>
				{{ $t('blackjackSideNav.rulesText16') }}
				{{ $t('blackjackSideNav.rulesText17') }}
				{{ $t('blackjackSideNav.rulesText18') }}
			</p>

			<h3>{{ $t('blackjackSideNav.rulesText19') }}</h3>
			<p>
				{{ $t('blackjackSideNav.rulesText20') }}
				<b>{{ $t('blackjackSideNav.rulesText21') }}</b>
				{{ $t('blackjackSideNav.rulesText22') }}
				<b>{{ $t('blackjackSideNav.rulesText23') }}</b>
				<b>{{ $t('blackjackSideNav.rulesText24') }}</b>
				<b>{{ $t('blackjackSideNav.rulesText25') }}</b>
				{{ $t('blackjackSideNav.rulesText26') }}
			</p>

			<h3>{{ $t('blackjackSideNav.rulesText27') }}</h3>
			<p>
				{{ $t('blackjackSideNav.rulesText28') }}
				<b>{{ $t('blackjackSideNav.rulesText29') }}</b>
				{{ $t('blackjackSideNav.rulesText30') }}
				<b>{{ $t('blackjackSideNav.rulesText31') }}</b>
				{{ $t('blackjackSideNav.rulesText32') }}
				<b>{{ $t('blackjackSideNav.rulesText33') }}</b>
				{{ $t('blackjackSideNav.rulesText34') }}
				<b>{{ $t('blackjackSideNav.rulesText35') }}</b>
				{{ $t('blackjackSideNav.rulesText36') }}
				{{ $t('blackjackSideNav.rulesText37') }}
			</p>
        </div>
    </div>
</template>

<style scoped>
button.open_snav {
	position: fixed;
	top: 0;
	right: 0;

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
	right: 0;
	
	width: 115px;
	height: 100%;

	background-color: #383838;

	z-index: 1000;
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

nav button {
    display: block;
    width: 100%;

    color: white;
	font-family: inherit;
    font-size: inherit;
    text-align: left;
	
    background-color: #202020;

    padding: 10px;

    border: none;
    cursor: pointer;

    border-radius: 6px;
}

nav button:hover {
	background-color: #4c4c4c;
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

    width: 600px;
    max-width: 80%;
	max-height: 700px;

    padding: 30px;

    background-color: #383838;
    color: white;

    border-radius: 6px;

	overflow-y: auto;
}

div.popup h2 {
	margin: 0;

	font-size: 45px;
}

div.popup h3 {
	margin: 0;

	font-size: 35px;
}

div.popup p {
	margin: 0;
	margin-bottom: 20px;

	font-size: 18px;
}

button.close {
    position: absolute;

    top: 10px;
    right: 10px;

    background-color: #202020;
    color: white;

    border: none;

    padding: 8px 12px;

    cursor: pointer;

    border-radius: 6px;
}

@media screen and (max-width: 800px) {
	button.open_snav {
		display: block;
	}

	button.bopen {
		transform: translateX(-115px);
        transition: transform 0.3s ease;
	}

	nav {
		transform: translateX(100%);
        transition: transform 0.3s ease;
	}

	nav.open {
		transform: translateX(0);
	}
}
</style>