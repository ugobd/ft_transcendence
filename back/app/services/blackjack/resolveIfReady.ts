import BlackjackRounds from "#models/blackjack_round"
import BlackjackHands from "#models/blackjack_hand"

import { resolveRound } from "./resolveRound.js"


export async function resolveIfReady(round: BlackjackRounds, trx: any)
{
	const hands = await BlackjackHands.query({ client: trx })
		.where('roundId', round.id)

	const stillPlaying = hands.some((hand) => hand.status === 'playing')

	if (stillPlaying)
		return false

	await resolveRound(round, trx)
	return true
}