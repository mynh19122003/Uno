/**
 * Deck Generation Utilities
 * Algorithmically generates the standard 108-card UNO deck.
 */

import { COLORS, ACTION_CARDS, WILD_CARDS, NUMBER_RANGE } from './constants';

/**
 * Creates a single card object
 * @param {string} type - 'number', 'action', or 'wild'
 * @param {string|number} value - The card value (0-9, skip, reverse, draw2, wild, wild_draw4)
 * @param {string|null} color - Card color (null for wild cards)
 * @returns {Object} Card object with unique id
 */
const createCard = (type, value, color = null) => ({
  id: `${color || 'wild'}_${value}_${Math.random().toString(36).substr(2, 9)}`,
  type,
  value,
  color,
});

/**
 * Generates the initial UNO deck (108 cards)
 * 
 * Distribution per color (4 colors = 100 colored cards):
 * - 1x Zero (0)
 * - 2x each number (1-9) = 18 cards
 * - 2x each action (skip, reverse, draw2) = 6 cards
 * Total per color: 25 cards
 * 
 * Wild cards (8 cards):
 * - 4x Wild
 * - 4x Wild Draw Four
 * 
 * Grand total: (25 * 4) + 8 = 108 cards
 * 
 * @returns {Array} Array of 108 card objects
 */
export const createDeck = () => {
  const deck = [];

  // Generate colored cards for each color
  COLORS.forEach((color) => {
    // Add one Zero card per color
    deck.push(createCard('number', 0, color));

    // Add two of each number (1-9) per color
    for (let num = NUMBER_RANGE.min + 1; num <= NUMBER_RANGE.max; num++) {
      deck.push(createCard('number', num, color));
      deck.push(createCard('number', num, color));
    }

    // Add two of each action card per color
    ACTION_CARDS.forEach((action) => {
      deck.push(createCard('action', action, color));
      deck.push(createCard('action', action, color));
    });
  });

  // Add Wild cards (4 of each type)
  WILD_CARDS.forEach((wildType) => {
    for (let i = 0; i < 4; i++) {
      deck.push(createCard('wild', wildType, null));
    }
  });

  return deck;
};

/**
 * Shuffles an array using the Fisher-Yates algorithm
 * Creates a new shuffled array without modifying the original
 * @param {Array} array - Array to shuffle
 * @returns {Array} New shuffled array
 */
export const shuffle = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

/**
 * Deals cards to players from the deck
 * @param {Array} deck - The deck to deal from
 * @param {number} numPlayers - Number of players
 * @param {number} cardsPerPlayer - Cards to deal to each player
 * @returns {Object} { players: {playerId: cards[]}, remainingDeck: cards[] }
 */
export const dealCards = (deck, numPlayers, cardsPerPlayer) => {
  const players = {};
  let deckIndex = 0;

  // Initialize player hands
  for (let i = 0; i < numPlayers; i++) {
    players[String(i)] = [];
  }

  // Deal cards round-robin style
  for (let card = 0; card < cardsPerPlayer; card++) {
    for (let player = 0; player < numPlayers; player++) {
      if (deckIndex < deck.length) {
        players[String(player)].push(deck[deckIndex]);
        deckIndex++;
      }
    }
  }

  return {
    players,
    remainingDeck: deck.slice(deckIndex),
  };
};

/**
 * Finds the first valid starting card (must be a number card)
 * @param {Array} deck - The deck to search
 * @returns {Object} { card, remainingDeck }
 */
export const findStartingCard = (deck) => {
  const startIndex = deck.findIndex((card) => card.type === 'number');
  if (startIndex === -1) {
    // Fallback: just use the first card (shouldn't happen with proper deck)
    return { card: deck[0], remainingDeck: deck.slice(1) };
  }
  
  const card = deck[startIndex];
  const remainingDeck = [...deck.slice(0, startIndex), ...deck.slice(startIndex + 1)];
  return { card, remainingDeck };
};
