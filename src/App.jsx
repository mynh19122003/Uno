/**
 * UNO Game - Main Application Entry Point
 * Sets up boardgame.io Client with React
 */

import { Client } from 'boardgame.io/react';
import { Local } from 'boardgame.io/multiplayer';
import { UnoGame } from './game/Game';
import Board from './components/Board';
import './index.css';

/**
 * Create the UNO game client
 * Uses Local multiplayer for same-device play
 */
const UnoClient = Client({
  game: UnoGame,
  board: Board,
  numPlayers: 2,
  multiplayer: Local(),
  debug: false,
});

/**
 * App Component
 * Renders two player views side by side for local play
 */
function App() {
  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="game-title">
          <span className="uno-text">UNO</span>
          <span className="subtitle">Card Game</span>
        </h1>
      </header>
      
      <main className="game-container">
        <div className="player-view">
          <div className="player-view-label">Player 1</div>
          <UnoClient playerID="0" />
        </div>
        
        <div className="divider"></div>
        
        <div className="player-view">
          <div className="player-view-label">Player 2</div>
          <UnoClient playerID="1" />
        </div>
      </main>
      
      <footer className="app-footer">
        <p>Built with boardgame.io & React</p>
      </footer>
    </div>
  );
}

export default App;
