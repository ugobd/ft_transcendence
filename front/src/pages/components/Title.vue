<script setup>
</script>

<template>
	<header>
		<h1>{{ $t('title.heading') }}</h1>
		<p>
			{{ $t('title.line1') }}<br>
			{{ $t('title.line2') }}<br>
			{{ $t('title.line3') }}<br>
			{{ $t('title.line4') }}<br>
		</p>
	</header>
</template>

<style scoped>
header {
	text-align: center;
	color: white;

	margin-left: 115px;
	margin-right: 10px;
	margin-bottom: 30px;

	display: flex;
	flex-direction: column;
	justify-content: center;
}

header h1 {
    font-size: 100px;

    margin: 0;
    padding-left: 20px;
    padding-right: 20px;
}

header p {
	font-size: 30px;

    margin: 0;
}

@media screen and (max-width: 800px) {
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


