'use client';

import { useState, useEffect, useMemo } from 'react';
import { Memo } from '../types/memo';
import { getMemos } from '../utils/storage';
import MemoInput from './MemoInput';
import MemoList from './MemoList';
import MemorizationMode from './MemorizationMode';
import FilterBar, { FilterType } from './FilterBar';

export default function MemoApp() {
  const [memos, setMemos] = useState<Memo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMemorizationMode, setIsMemorizationMode] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  useEffect(() => {
    const loadMemos = () => {
      try {
        const savedMemos = getMemos();
        setMemos(savedMemos);
      } catch (error) {
        console.error('Error loading memos:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadMemos();
  }, []);

  const handleMemoAdded = (newMemo: Memo) => {
    setMemos(prevMemos => [newMemo, ...prevMemos]);
  };

  const handleMemoUpdated = (updatedMemo: Memo) => {
    setMemos(prevMemos => 
      prevMemos.map(memo => 
        memo.id === updatedMemo.id ? updatedMemo : memo
      )
    );
  };

  const handleMemoDeleted = (deletedId: string) => {
    setMemos(prevMemos => prevMemos.filter(memo => memo.id !== deletedId));
  };

  const toggleMemorizationMode = () => {
    setIsMemorizationMode(prev => !prev);
  };

  // Filter memos based on active filter
  const filteredMemos = useMemo(() => {
    const now = new Date();
    const recentThreshold = new Date(now.getTime() - 48 * 60 * 60 * 1000); // 48 hours ago

    switch (activeFilter) {
      case 'stuck':
        return memos.filter(memo => memo.difficulty === 'stuck');
      case 'recent':
        return memos.filter(memo => {
          const lastEdited = memo.lastEdited || memo.updatedAt;
          return lastEdited >= recentThreshold;
        });
      default:
        return memos;
    }
  }, [memos, activeFilter]);

  // Calculate memo counts for filter bar
  const memoCounts = useMemo(() => {
    const now = new Date();
    const recentThreshold = new Date(now.getTime() - 48 * 60 * 60 * 1000); // 48 hours ago

    return {
      all: memos.length,
      stuck: memos.filter(memo => memo.difficulty === 'stuck').length,
      recent: memos.filter(memo => {
        const lastEdited = memo.lastEdited || memo.updatedAt;
        return lastEdited >= recentThreshold;
      }).length,
    };
  }, [memos]);

  if (isLoading) {
    return (
      <div className="memo-app">
        <div className="memo-loading">
          <div className="loading-spinner"></div>
          <p>Loading your memos...</p>
        </div>
      </div>
    );
  }

  if (isMemorizationMode) {
    return (
      <div className="memo-app">
        <MemorizationMode 
          memos={memos}
          onToggleMode={toggleMemorizationMode}
        />
      </div>
    );
  }

  return (
    <div className="memo-app">
      <header className="memo-header">
        <div className="header-content">
          <div className="header-text">
            <h1>Memo App</h1>
            <p>Share your thoughts in a simple timeline</p>
          </div>
          <button 
            className="memorization-toggle-btn"
            onClick={toggleMemorizationMode}
            title="Switch to memorization mode"
          >
            🧠 Memorize
          </button>
        </div>
      </header>
      
      <main className="memo-main">
        <MemoInput onMemoAdded={handleMemoAdded} />
        <FilterBar 
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          memosCount={memoCounts}
        />
        <MemoList 
          memos={filteredMemos}
          onMemoUpdated={handleMemoUpdated}
          onMemoDeleted={handleMemoDeleted}
        />
      </main>
    </div>
  );
}
