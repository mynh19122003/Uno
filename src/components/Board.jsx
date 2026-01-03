/**
 * Board Component
 * Main game board displaying all players, discard pile, and draw pile
 */

import { useState } from 'react';
import Card from './Card';
import { COLORS } from '../utils/constants';
import './Board.css';

/**
 * Checks if a card can be played on the current discard pile
 */
const isCardPlayable = (card, topCard, activeColor) => {
  if (card.type === 'wild') return true;
  if (card.color === activeColor) return true;
  if (card.value === topCard.value) return true;
  return false;
};

/**
 * Color Picker Modal for Wild cards
 */
const ColorPicker = ({ onSelect, onCancel }) => (
  <div className="color-picker-overlay">
    <div className="color-picker-modal">
      <h3>Choose a Color</h3>
      <div className="color-options">
        {COLORS.map((color) => (
          <button
            key={color}
            className={`color-option ${color}`}
            onClick={() => onSelect(color)}
          >
            {color.charAt(0).toUpperCase() + color.slice(1)}
          </button>
        ))}
      </div>
      <button className="cancel-btn" onClick={onCancel}>Cancel</button>
    </div>
  </div>
);

/**
 * Board Component
 * @param {Object} props - boardgame.io props (G, ctx, moves, playerID, etc.)
 */
const Board = ({ G, ctx, moves, playerID }) => {
  const [selectedCard, setSelectedCard] = useState(null);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [pendingCardIndex, setPendingCardIndex] = useState(null);

  // Get current game state
  const topCard = G.discardPile[G.discardPile.length - 1];
  const currentPlayerHand = G.players[playerID] || [];
  const isMyTurn = ctx.currentPlayer === playerID;
  const hasDrawn = G.hasDrawnThisTurn;

  // Handle card click
  const handleCardClick = (index) => {
    if (!isMyTurn) return;
    
    const card = currentPlayerHand[index];
    
    // Check if card is playable
    if (!isCardPlayable(card, topCard, G.activeColor)) {
      return;
    }

    // Wild cards need color selection
    if (card.type === 'wild') {
      setPendingCardIndex(index);
      setShowColorPicker(true);
      return;
    }

    // Play the card
    moves.playCard(index);
    setSelectedCard(null);
  };

  // Handle color selection for Wild cards
  const handleColorSelect = (color) => {
    if (pendingCardIndex !== null) {
      moves.playCard(pendingCardIndex, color);
    }
    setShowColorPicker(false);
    setPendingCardIndex(null);
    setSelectedCard(null);
  };

  // Handle draw pile click
  const handleDrawClick = () => {
    if (!isMyTurn || hasDrawn) return;
    moves.drawCard();
  };

  // Handle pass turn
  const handlePass = () => {
    if (!isMyTurn || !hasDrawn) return;
    moves.passTurn();
  };

  // Render opponent hands (card backs only)
  const renderOpponentHands = () => {
    const opponents = Object.keys(G.players).filter(id => id !== playerID);
    
    return opponents.map((opponentId) => {
      const hand = G.players[opponentId];
      const isCurrentPlayer = ctx.currentPlayer === opponentId;
      
      return (
        <div 
          key={opponentId} 
          className={`opponent-hand ${isCurrentPlayer ? 'active' : ''}`}
        >
          <div className="player-label">
            Player {parseInt(opponentId) + 1}
            {isCurrentPlayer && <span className="turn-indicator"> (Playing...)</span>}
          </div>
          <div className="opponent-cards">
            {hand.map((_, index) => (
              <Card 
                key={index} 
                isBack={true} 
                size="small"
              />
            ))}
          </div>
          <div className="card-count">{hand.length} cards</div>
        </div>
      );
    });
  };

  // Check for game over
  if (ctx.gameover) {
    return (
      <div className="game-board">
        <div className="game-over">
          <h1>🎉 Game Over! 🎉</h1>
          <h2>Player {parseInt(ctx.gameover.winner) + 1} Wins!</h2>
          <p>Refresh the page to play again</p>
        </div>
      </div>
    );
  }

  return (
    <div className="game-board">
      {/* Game Status */}
      <div className="game-status">
        <div className="status-item">
          <span className="label">Current Turn:</span>
          <span className="value">Player {parseInt(ctx.currentPlayer) + 1}</span>
        </div>
        <div className="status-item">
          <span className="label">Direction:</span>
          <span className="value">{G.playDirection === 1 ? '→ Clockwise' : '← Counter-clockwise'}</span>
        </div>
        <div className="status-item">
          <span className="label">Active Color:</span>
          <span className={`color-indicator ${G.activeColor}`}>{G.activeColor}</span>
        </div>
      </div>

      {/* Opponent Hands */}
      <div className="opponents-area">
        {renderOpponentHands()}
      </div>

      {/* Center Area: Discard & Draw Piles */}
      <div className="center-area">
        <div className="draw-pile" onClick={handleDrawClick}>
          <Card isBack={true} size="large" />
          <div className="pile-label">Draw ({G.deck.length})</div>
          {isMyTurn && !hasDrawn && (
            <div className="click-hint">Click to draw</div>
          )}
        </div>

        <div className="discard-pile">
          <Card card={topCard} size="large" />
          <div className="pile-label">Discard ({G.discardPile.length})</div>
        </div>
      </div>

      {/* Action Buttons */}
      {isMyTurn && hasDrawn && (
        <div className="action-buttons">
          <button className="pass-btn" onClick={handlePass}>
            Pass Turn
          </button>
        </div>
      )}

      {/* Player Hand */}
      <div className="player-area">
        <div className="player-label">
          Your Hand (Player {parseInt(playerID) + 1})
          {isMyTurn && <span className="your-turn"> - Your Turn!</span>}
        </div>
        <div className="player-hand">
          {currentPlayerHand.map((card, index) => {
            const playable = isMyTurn && isCardPlayable(card, topCard, G.activeColor);
            return (
              <Card
                key={card.id}
                card={card}
                isPlayable={playable}
                isSelected={selectedCard === index}
                onClick={() => handleCardClick(index)}
                size="medium"
              />
            );
          })}
        </div>
        {currentPlayerHand.length === 0 && (
          <div className="empty-hand">No cards in hand</div>
        )}
      </div>

      {/* Color Picker Modal */}
      {showColorPicker && (
        <ColorPicker 
          onSelect={handleColorSelect}
          onCancel={() => {
            setShowColorPicker(false);
            setPendingCardIndex(null);
          }}
        />
      )}
    </div>
  );
};

export default Board;
