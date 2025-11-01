'use client';

import { useState } from 'react';
import { addMemo } from '../utils/storage';
import { Memo } from '../types/memo';

interface MemoInputProps {
  onMemoAdded: (memo: Memo) => void;
}

export default function MemoInput({ onMemoAdded }: MemoInputProps) {
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim() || isSubmitting) return;
    
    setIsSubmitting(true);
    
    try {
      const newMemo = addMemo(content);
      onMemoAdded(newMemo);
      setContent('');
    } catch (error) {
      console.error('Error adding memo:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit(e);
    }
  };

  return (
    <div className="memo-input-container">
      <form onSubmit={handleSubmit} className="memo-form">
        <div className="memo-input-wrapper">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="What's happening?"
            className="memo-textarea"
            rows={3}
            maxLength={280}
            disabled={isSubmitting}
          />
          <div className="memo-input-footer">
            <div className="character-count">
              {content.length}/280
            </div>
            <button
              type="submit"
              disabled={!content.trim() || isSubmitting || content.length > 280}
              className="memo-submit-btn"
            >
              {isSubmitting ? 'Posting...' : 'Post'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
