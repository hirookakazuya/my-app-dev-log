'use client';

import { useState, useEffect } from 'react';
import { MemorizationCard as CardType } from '../utils/chunking';

interface MemorizationCardProps {
  card: CardType;
  onNext: () => void;
  onPrevious: () => void;
  onToggleMode: () => void;
  isFirst: boolean;
  isLast: boolean;
}

export default function MemorizationCard({ 
  card, 
  onNext, 
  onPrevious, 
  onToggleMode,
  isFirst,
  isLast 
}: MemorizationCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);

  // Reset card state when card changes
  useEffect(() => {
    setIsFlipped(false);
    setShowHint(false);
  }, [card.id]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowRight':
      case ' ':
        e.preventDefault();
        if (isFlipped) {
          onNext();
        } else {
          setIsFlipped(true);
        }
        break;
      case 'ArrowLeft':
        e.preventDefault();
        if (isFlipped) {
          setIsFlipped(false);
        } else {
          onPrevious();
        }
        break;
      case 'Enter':
        e.preventDefault();
        setIsFlipped(!isFlipped);
        break;
      case 'Escape':
        e.preventDefault();
        onToggleMode();
        break;
      case 'h':
        e.preventDefault();
        setShowHint(!showHint);
        break;
    }
  };

  return (
    <div 
      className="memorization-card-container"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <div className="memorization-card">
        <div className="card-header">
          <div className="card-progress">
            Card {card.cardIndex + 1} of {card.totalCards}
          </div>
          <button 
            className="mode-toggle-btn"
            onClick={onToggleMode}
            title="Back to timeline (Esc)"
          >
            📝
          </button>
        </div>

        <div className="card-content">
          <div className={`card-text ${isFlipped ? 'flipped' : ''}`}>
            {isFlipped ? (
              <div className="card-answer">
                <h3>Answer:</h3>
                <p>{card.content}</p>
              </div>
            ) : (
              <div className="card-question">
                <h3>Question:</h3>
                <p>What is this about?</p>
                {showHint && (
                  <div className="card-hint">
                    <p><em>Hint: Press 'h' to hide hint</em></p>
                    <p className="hint-text">{card.content.substring(0, 50)}...</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="card-actions">
          <button 
            className="card-btn secondary"
            onClick={onPrevious}
            disabled={isFirst}
            title="Previous (←)"
          >
            ← Previous
          </button>
          
          <div className="card-center-actions">
            <button 
              className="card-btn hint"
              onClick={() => setShowHint(!showHint)}
              title="Toggle hint (h)"
            >
              {showHint ? 'Hide Hint' : 'Show Hint'}
            </button>
            
            <button 
              className="card-btn primary"
              onClick={() => setIsFlipped(!isFlipped)}
              title="Flip card (Enter)"
            >
              {isFlipped ? 'Show Question' : 'Show Answer'}
            </button>
          </div>
          
          <button 
            className="card-btn secondary"
            onClick={isFlipped ? onNext : () => setIsFlipped(true)}
            disabled={isLast && isFlipped}
            title="Next (→ or Space)"
          >
            {isFlipped ? 'Next →' : 'Flip →'}
          </button>
        </div>

        <div className="card-shortcuts">
          <div className="shortcut">
            <kbd>←</kbd> Previous
          </div>
          <div className="shortcut">
            <kbd>→</kbd> Next
          </div>
          <div className="shortcut">
            <kbd>Enter</kbd> Flip
          </div>
          <div className="shortcut">
            <kbd>h</kbd> Hint
          </div>
          <div className="shortcut">
            <kbd>Esc</kbd> Exit
          </div>
        </div>
      </div>
    </div>
  );
}
