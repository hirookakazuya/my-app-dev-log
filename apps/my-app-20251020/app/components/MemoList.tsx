'use client';

import { useState } from 'react';
import { Memo } from '../types/memo';
import { updateMemo, deleteMemo, updateMemoDifficulty } from '../utils/storage';

interface MemoListProps {
  memos: Memo[];
  onMemoUpdated: (memo: Memo) => void;
  onMemoDeleted: (id: string) => void;
}

export default function MemoList({ memos, onMemoUpdated, onMemoDeleted }: MemoListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const handleEdit = (memo: Memo) => {
    setEditingId(memo.id);
    setEditContent(memo.content);
  };

  const handleSaveEdit = async (id: string) => {
    if (!editContent.trim()) return;
    
    try {
      const updatedMemo = updateMemo(id, editContent);
      if (updatedMemo) {
        onMemoUpdated(updatedMemo);
        setEditingId(null);
        setEditContent('');
      }
    } catch (error) {
      console.error('Error updating memo:', error);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent('');
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this memo?')) {
      try {
        const success = deleteMemo(id);
        if (success) {
          onMemoDeleted(id);
        }
      } catch (error) {
        console.error('Error deleting memo:', error);
      }
    }
  };

  const handleDifficultyChange = async (id: string, difficulty: 'easy' | 'medium' | 'stuck') => {
    try {
      const updatedMemo = updateMemoDifficulty(id, difficulty);
      if (updatedMemo) {
        onMemoUpdated(updatedMemo);
      }
    } catch (error) {
      console.error('Error updating memo difficulty:', error);
    }
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime())) / 1000;
    
    if (diffInSeconds < 60) return 'now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d`;
    
    return date.toLocaleDateString();
  };

  if (memos.length === 0) {
    return (
      <div className="memo-list-empty">
        <div className="empty-state">
          <h3>No memos yet</h3>
          <p>Start by writing your first memo above!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="memo-list">
      {memos.map((memo) => (
        <div key={memo.id} className="memo-item">
          <div className="memo-content">
            {editingId === memo.id ? (
              <div className="memo-edit-form">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="memo-edit-textarea"
                  rows={3}
                  maxLength={280}
                  autoFocus
                />
                <div className="memo-edit-actions">
                  <button
                    onClick={() => handleSaveEdit(memo.id)}
                    disabled={!editContent.trim() || editContent.length > 280}
                    className="memo-save-btn"
                  >
                    Save
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="memo-cancel-btn"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="memo-text">{memo.content}</div>
                <div className="memo-meta">
                  <span className="memo-time">{formatDate(memo.createdAt)}</span>
                  {memo.updatedAt.getTime() !== memo.createdAt.getTime() && (
                    <span className="memo-edited">(edited)</span>
                  )}
                </div>
              </>
            )}
          </div>
          
          {editingId !== memo.id && (
            <div className="memo-actions">
              <div className="memo-difficulty-buttons">
                <button
                  onClick={() => handleDifficultyChange(memo.id, 'easy')}
                  className={`difficulty-btn easy ${memo.difficulty === 'easy' ? 'active' : ''}`}
                  title="Mark as easy"
                >
                  😊
                </button>
                <button
                  onClick={() => handleDifficultyChange(memo.id, 'medium')}
                  className={`difficulty-btn medium ${memo.difficulty === 'medium' ? 'active' : ''}`}
                  title="Mark as medium"
                >
                  😐
                </button>
                <button
                  onClick={() => handleDifficultyChange(memo.id, 'stuck')}
                  className={`difficulty-btn stuck ${memo.difficulty === 'stuck' ? 'active' : ''}`}
                  title="Mark as stuck/needs work"
                >
                  😰
                </button>
              </div>
              <div className="memo-main-actions">
                <button
                  onClick={() => handleEdit(memo)}
                  className="memo-action-btn edit-btn"
                  title="Edit memo"
                >
                  ✏️
                </button>
                <button
                  onClick={() => handleDelete(memo.id)}
                  className="memo-action-btn delete-btn"
                  title="Delete memo"
                >
                  🗑️
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
