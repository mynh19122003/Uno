# UNO Card Game

A web-based UNO card game built with **React (Vite)** and **boardgame.io**.

## Features

- 🎴 Complete UNO game logic with all standard rules
- 🎨 Vibrant CSS-styled cards (no images required)
- 🔄 Support for special cards: Skip, Reverse, Draw Two, Wild, Wild Draw Four
- 👥 Local 2-player mode with split-screen view
- ⚙️ Configurable house rules (stackable draw cards, etc.)
- 🏆 Win detection when a player empties their hand

## Project Structure

```
src/
├── utils/
│   ├── constants.js    # Game constants (colors, card types, settings)
│   └── deck.js         # Deck generation & shuffle algorithms
├── game/
│   └── Game.js         # boardgame.io game logic (moves, validation, win condition)
├── components/
│   ├── Card.jsx        # Reusable card component
│   ├── Card.css        # Card styles
│   ├── Board.jsx       # Main game board
│   └── Board.css       # Board styles
├── App.jsx             # Application entry point
├── main.jsx            # React DOM render
└── index.css           # Global styles
```

## Installation

1. **Clone or navigate to the project directory:**

   ```bash
   cd c:\Code\Uno
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start the development server:**

   ```bash
   npm run dev
   ```

4. **Open in browser:**
   Navigate to `http://localhost:5173`

## How to Play

1. The game starts with each player receiving 7 cards
2. Players take turns matching cards by **color** or **value**
3. **Wild cards** can be played anytime and let you choose the next color
4. **Special cards:**
   - **Skip** → Next player loses their turn
   - **Reverse** → Play direction changes
   - **Draw Two** → Next player draws 2 cards and loses their turn
   - **Wild Draw Four** → Choose color + next player draws 4 cards
5. If you can't play, click the draw pile to draw a card
6. After drawing, you can play the drawn card or pass your turn
7. **First player to empty their hand wins!**

## Game Configuration

House rules can be configured in `src/utils/constants.js`:

```javascript
export const DEFAULT_GAME_SETTINGS = {
  stackDrawCards: false, // Allow stacking Draw 2/4 cards
  drawUntilPlayable: false, // Force drawing until playable card found
  initialHandSize: 7, // Cards dealt at start
  numPlayers: 2, // Number of players
};
```

## Tech Stack

- **React** (Vite) - UI framework
- **boardgame.io** - Game state management & turn-based logic
- **Vanilla CSS** - Styling with gradients and animations

## License

MIT
