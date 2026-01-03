/**
 * UNO Game Logic for boardgame.io
 * Implements the complete game state management, moves, and win conditions.
 */

import { createDeck, shuffle, dealCards, findStartingCard } from '../utils/deck';
import { DEFAULT_GAME_SETTINGS } from '../utils/constants';

/**
 * Checks if a card can be legally played on the current discard pile
 * @param {Object} card - Card to play
 * @param {Object} topCard - Top card of discard pile
 * @param {string} activeColor - Current active color (may differ from topCard for Wild)
 * @returns {boolean} True if the play is valid
 */
const isValidPlay = (card, topCard, activeColor) => {
  // Wild cards can always be played
  if (card.type === 'wild') {
    return true;
  }

  // Match by color
  if (card.color === activeColor) {
    return true;
  }

  // Match by value (number or action type)
  if (card.value === topCard.value) {
    return true;
  }

  return false;
};

/**
 * Calculates the next player index based on play direction
 * @param {string} currentPlayer - Current player ID
 * @param {number} numPlayers - Total number of players
 * @param {number} direction - Play direction (1 = clockwise, -1 = counter-clockwise)
 * @param {number} skip - Number of players to skip (default 1)
 * @returns {string} Next player ID
 */
const getNextPlayer = (currentPlayer, numPlayers, direction, skip = 1) => {
  const current = parseInt(currentPlayer, 10);
  let next = (current + direction * skip) % numPlayers;
  if (next < 0) next += numPlayers;
  return String(next);
};

/**
 * Reshuffles the discard pile back into the deck when deck is empty
 * Keeps the top card on the discard pile
 * @param {Object} G - Game state
 */
const reshuffleDeck = (G) => {
  if (G.deck.length === 0 && G.discardPile.length > 1) {
    // Keep the top card, shuffle the rest back into deck
    const topCard = G.discardPile[G.discardPile.length - 1];
    const cardsToShuffle = G.discardPile.slice(0, -1);
    G.deck = shuffle(cardsToShuffle);
    G.discardPile = [topCard];
  }
};

/**
 * Applies special card effects (Skip, Reverse, Draw 2, Wild Draw 4)
 * @param {Object} params - { G, ctx, events, card, chosenColor }
 */
const applyCardEffect = ({ G, ctx, events, card, chosenColor }) => {
  const numPlayers = ctx.numPlayers;

  switch (card.value) {
    case 'skip':
      // Skip the next player by moving to the player after next
      G.skipNextPlayer = true;
      break;

    case 'reverse':
      // Reverse play direction
      G.playDirection *= -1;
      // In 2-player game, reverse acts like skip
      if (numPlayers === 2) {
        G.skipNextPlayer = true;
      }
      break;

    case 'draw2':
      // Next player draws 2 cards and loses their turn
      const draw2Target = getNextPlayer(ctx.currentPlayer, numPlayers, G.playDirection);
      for (let i = 0; i < 2; i++) {
        reshuffleDeck(G);
        if (G.deck.length > 0) {
          G.players[draw2Target].push(G.deck.pop());
        }
      }
      G.skipNextPlayer = true;
      break;

    case 'wild':
      // Set the chosen color
      G.activeColor = chosenColor;
      break;

    case 'wild_draw4':
      // Set the chosen color and make next player draw 4
      G.activeColor = chosenColor;
      const draw4Target = getNextPlayer(ctx.currentPlayer, numPlayers, G.playDirection);
      for (let i = 0; i < 4; i++) {
        reshuffleDeck(G);
        if (G.deck.length > 0) {
          G.players[draw4Target].push(G.deck.pop());
        }
      }
      G.skipNextPlayer = true;
      break;

    default:
      // Number cards have no special effect
      break;
  }
};

/**
 * UNO Game Definition for boardgame.io
 */
export const UnoGame = {
  name: 'uno',

  // Initial game setup
  setup: ({ ctx }) => {
    const settings = { ...DEFAULT_GAME_SETTINGS, numPlayers: ctx.numPlayers };
    
    // Create and shuffle deck
    let deck = shuffle(createDeck());

    // Deal cards to players
    const { players, remainingDeck } = dealCards(
      deck,
      ctx.numPlayers,
      settings.initialHandSize
    );
    deck = remainingDeck;

    // Find a valid starting card (must be a number card)
    const { card: startingCard, remainingDeck: finalDeck } = findStartingCard(deck);

    return {
      deck: finalDeck,
      discardPile: [startingCard],
      players,
      activeColor: startingCard.color,
      playDirection: 1, // 1 = clockwise, -1 = counter-clockwise
      skipNextPlayer: false,
      hasDrawnThisTurn: false,
      gameSettings: settings,
    };
  },

  // Game moves
  moves: {
    /**
     * Draw a card from the deck
     * Player can only draw once per turn if they have no valid plays
     */
    drawCard: ({ G, ctx, events }) => {
      // Can only draw once per turn
      if (G.hasDrawnThisTurn) {
        return;
      }

      // Reshuffle if deck is empty
      reshuffleDeck(G);

      // Draw a card if deck has cards
      if (G.deck.length > 0) {
        const drawnCard = G.deck.pop();
        G.players[ctx.currentPlayer].push(drawnCard);
        G.hasDrawnThisTurn = true;
      }
    },

    /**
     * Play a card from hand onto the discard pile
     * @param {number} cardIndex - Index of card in player's hand
     * @param {string} chosenColor - Required for Wild cards, the color choice
     */
    playCard: ({ G, ctx, events }, cardIndex, chosenColor) => {
      const playerHand = G.players[ctx.currentPlayer];
      
      // Validate card index
      if (cardIndex < 0 || cardIndex >= playerHand.length) {
        return;
      }

      const card = playerHand[cardIndex];
      const topCard = G.discardPile[G.discardPile.length - 1];

      // Validate the play
      if (!isValidPlay(card, topCard, G.activeColor)) {
        return;
      }

      // Wild cards require a color choice
      if (card.type === 'wild' && !chosenColor) {
        return;
      }

      // Remove card from hand and add to discard pile
      playerHand.splice(cardIndex, 1);
      G.discardPile.push(card);

      // Update active color (for non-wild cards, use card's color)
      if (card.type !== 'wild') {
        G.activeColor = card.color;
      }

      // Apply special card effects
      applyCardEffect({ G, ctx, events, card, chosenColor });

      // Reset draw state for next player
      G.hasDrawnThisTurn = false;

      // End turn
      events.endTurn();
    },

    /**
     * Pass turn after drawing (if player has drawn but cannot/doesn't want to play)
     */
    passTurn: ({ G, ctx, events }) => {
      // Can only pass after drawing
      if (!G.hasDrawnThisTurn) {
        return;
      }

      G.hasDrawnThisTurn = false;
      events.endTurn();
    },
  },

  // Turn configuration
  turn: {
    // Handle turn order with skips and direction changes
    order: {
      first: () => 0,
      next: ({ G, ctx }) => {
        const numPlayers = ctx.numPlayers;
        let nextPlayer = getNextPlayer(ctx.currentPlayer, numPlayers, G.playDirection);
        
        // Handle skip
        if (G.skipNextPlayer) {
          G.skipNextPlayer = false;
          nextPlayer = getNextPlayer(nextPlayer, numPlayers, G.playDirection);
        }
        
        return parseInt(nextPlayer, 10);
      },
    },
  },

  // Win condition: first player to empty their hand wins
  endIf: ({ G, ctx }) => {
    for (let i = 0; i < ctx.numPlayers; i++) {
      if (G.players[String(i)].length === 0) {
        return { winner: String(i) };
      }
    }
    return undefined;
  },
};
