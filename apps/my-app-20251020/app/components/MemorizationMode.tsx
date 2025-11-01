'use client';

import { useState, useEffect, useCallback } from 'react';
import { MemorizationCard, createMemorizationCardsFromMemos, getAvailableDelimiters, ChunkingOptions } from '../utils/chunking';
import MemorizationCardComponent from './MemorizationCard';
import { Memo } from '../types/memo';

interface MemorizationModeProps {
  memos: Memo[];
  onToggleMode: () => void;
}

export default function MemorizationMode({ memos, onToggleMode }: MemorizationModeProps) {
  const [cards, setCards] = useState<MemorizationCard[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [delimiter, setDelimiter] = useState('\n\n');
  const [isGenerating, setIsGenerating] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  // Generate cards when memos or delimiter changes
  useEffect(() => {
    if (memos.length === 0) {
      setCards([]);
      setCurrentCardIndex(0);
      return;
    }

    setIsGenerating(true);
    try {
      const newCards = createMemorizationCardsFromMemos(memos, { delimiter });
      setCards(newCards);
      setCurrentCardIndex(0);
    } catch (error) {
      console.error('Error generating cards:', error);
    } finally {
      setIsGenerating(false);
    }
  }, [memos, delimiter]);

  const handleNext = useCallback(() => {
    setCurrentCardIndex(prev => Math.min(prev + 1, cards.length - 1));
  }, [cards.length]);

  const handlePrevious = useCallback(() => {
    setCurrentCardIndex(prev => Math.max(prev - 1, 0));
  }, []);

  // Touch gesture handling for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) {
      handleNext();
    } else if (isRightSwipe) {
      handlePrevious();
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return; // Don't interfere with form inputs
      }

      switch (e.key) {
        case 'ArrowRight':
        case ' ':
          e.preventDefault();
          handleNext();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          handlePrevious();
          break;
        case 'Home':
          e.preventDefault();
          setCurrentCardIndex(0);
          break;
        case 'End':
          e.preventDefault();
          setCurrentCardIndex(cards.length - 1);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrevious, cards.length]);

  if (isGenerating) {
    return (
      <div className="memorization-loading">
        <div className="loading-spinner"></div>
        <p>Generating memorization cards...</p>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="memorization-empty">
        <div className="empty-state">
          <h3>No content to memorize</h3>
          <p>Add some memos first, then come back to practice!</p>
          <button className="mode-toggle-btn" onClick={onToggleMode}>
            Back to Timeline
          </button>
        </div>
      </div>
    );
  }

  const currentCard = cards[currentCardIndex];
  const isFirst = currentCardIndex === 0;
  const isLast = currentCardIndex === cards.length - 1;

  return (
    <div className="memorization-mode">
      <div className="memorization-header">
        <div className="memorization-controls">
          <button 
            className="mode-toggle-btn"
            onClick={onToggleMode}
            title="Back to timeline"
          >
            📝 Timeline
          </button>
          
          <div className="delimiter-selector">
            <label htmlFor="delimiter">Split by:</label>
            <select
              id="delimiter"
              value={delimiter}
              onChange={(e) => setDelimiter(e.target.value)}
              className="delimiter-select"
            >
              {getAvailableDelimiters().map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="memorization-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${((currentCardIndex + 1) / cards.length) * 100}%` }}
            />
          </div>
          <div className="progress-text">
            {currentCardIndex + 1} of {cards.length} cards
          </div>
        </div>
      </div>

      <div 
        className="memorization-content"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <MemorizationCardComponent
          card={currentCard}
          onNext={handleNext}
          onPrevious={handlePrevious}
          onToggleMode={onToggleMode}
          isFirst={isFirst}
          isLast={isLast}
        />
      </div>

      <div className="memorization-footer">
        <div className="swipe-hint">
          <span>💡 Swipe left/right or use arrow keys to navigate</span>
        </div>
      </div>
    </div>
  );
}
