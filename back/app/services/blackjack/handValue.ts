import type { Card } from "../../types/cards.js";

export function handValue(cards: Card[]): number{
    let total = 0;
    let aceCount = 0;

    for (const card of cards)
	{
        if (typeof card !== 'string' || card.length < 2)
		{
            throw new Error(`Carte invalide 1 : ${card}`);
        }

        const rank = card.slice(0, -1);
        const suit = card.slice(-1);

        if (!['H', 'D', 'C', 'S'].includes(suit))
		{
            throw new Error(`Couleur de carte invalide : ${card}`);
        }

        if (rank === 'AC')
		{
            total += 11;
            aceCount++;
        }
		else if (['JA', 'QU', 'KI'].includes(rank))
		{
            total += 10;
        }
		else
		{	
            const number = Number(rank);

            if (!Number.isInteger(number) || number < 2 || number > 10)
			{
                throw new Error(`Valeur de carte invalide 2 : ${card}`);
            }

            total += number;
        }
    }

    while (total > 21 && aceCount > 0)
	{
        total -= 10;
        aceCount--;
    }

    return total;
}