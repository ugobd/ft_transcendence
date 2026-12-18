export const avatarChoices =
[
    '../images/cards/Spades/Ace_of_Spades.png',
    '../images/cards/Spades/Jack_of_Spades.png',
    '../images/cards/Hearts/Queen_of_Hearts.png',
    '../images/cards/Diamonds/King_of_Diamonds.png',
    '../images/cards/Clubs/King_of_Clubs.png'
]

export const avatarUrls =
[
    new URL('../images/cards/Spades/Ace_of_Spades.png', import.meta.url).href,
    new URL('../images/cards/Spades/Jack_of_Spades.png', import.meta.url).href,
    new URL('../images/cards/Hearts/Queen_of_Hearts.png', import.meta.url).href,
    new URL('../images/cards/Diamonds/King_of_Diamonds.png', import.meta.url).href,
    new URL('../images/cards/Clubs/King_of_Clubs.png', import.meta.url).href
]

export function getAvatarUrl(avatar)
{
    const index = avatarChoices.indexOf(avatar)

    if (index === -1)
        return avatarUrls[0]

    return avatarUrls[index]
}