/**
 * UNO Game Constants
 * Defines colors, card types, and game settings for the UNO game.
 */

// Standard UNO colors
export const COLORS = ["red", "blue", "green", "yellow"];

// Special action cards (exist in each color)
export const ACTION_CARDS = ["skip", "reverse", "draw2"];

// Wild cards (colorless, playable anytime)
export const WILD_CARDS = ["wild", "wild_draw4"];

// Number cards range (0-9)
export const NUMBER_RANGE = { min: 0, max: 9 };

// Default game settings (house rules configuration)
export const DEFAULT_GAME_SETTINGS = {
  // Allow stacking Draw 2 cards on Draw 2, and Wild Draw 4 on Wild Draw 4
  stackDrawCards: false,
  // Force draw until a playable card is found
  drawUntilPlayable: false,
  // Number of cards dealt to each player at start
  initialHandSize: 7,
  // Number of players (2-10 for standard UNO)
  numPlayers: 2,
};

// Card point values (for scoring, if needed)
export const CARD_POINTS = {
  number: (value) => value,
  skip: 20,
  reverse: 20,
  draw2: 20,
  wild: 50,
  wild_draw4: 50,
};
