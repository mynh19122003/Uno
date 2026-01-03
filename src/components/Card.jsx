/**
 * Card Component
 * Renders a single UNO card with CSS-based styling
 */

import './Card.css';

/**
 * Card symbols for special cards
 */
const CARD_SYMBOLS = {
  skip: '⊘',
  reverse: '⟲',
  draw2: '+2',
  wild: '✦',
  wild_draw4: '+4',
};

/**
 * Get display value for a card
 * @param {Object} card - Card object
 * @returns {string} Display value
 */
const getCardDisplay = (card) => {
  if (card.type === 'number') {
    return String(card.value);
  }
  return CARD_SYMBOLS[card.value] || card.value;
};

/**
 * Card Component
 * @param {Object} props
 * @param {Object} props.card - Card data (null for back-face)
 * @param {boolean} props.isBack - Show card back instead of face
 * @param {boolean} props.isPlayable - Whether card can be played
 * @param {boolean} props.isSelected - Whether card is currently selected
 * @param {function} props.onClick - Click handler
 * @param {string} props.size - Card size ('small', 'medium', 'large')
 */
const Card = ({ 
  card, 
  isBack = false, 
  isPlayable = false,
  isSelected = false,
  onClick,
  size = 'medium'
}) => {
  // Render card back
  if (isBack || !card) {
    return (
      <div 
        className={`uno-card card-back ${size}`}
        onClick={onClick}
      >
        <div className="card-back-design">
          <span className="uno-logo">UNO</span>
        </div>
      </div>
    );
  }

  const displayValue = getCardDisplay(card);
  const colorClass = card.color || 'wild';
  const typeClass = card.type;

  return (
    <div 
      className={`uno-card ${colorClass} ${typeClass} ${size} ${isPlayable ? 'playable' : ''} ${isSelected ? 'selected' : ''}`}
      onClick={onClick}
    >
      <div className="card-content">
        <span className="card-value-top">{displayValue}</span>
        <span className="card-value-center">{displayValue}</span>
        <span className="card-value-bottom">{displayValue}</span>
      </div>
      {card.type === 'wild' && (
        <div className="wild-colors">
          <div className="wild-quarter red"></div>
          <div className="wild-quarter blue"></div>
          <div className="wild-quarter green"></div>
          <div className="wild-quarter yellow"></div>
        </div>
      )}
    </div>
  );
};

export default Card;
