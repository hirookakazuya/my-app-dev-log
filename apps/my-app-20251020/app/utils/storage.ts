import { Memo } from '../types/memo';

const STORAGE_KEY = 'memo-app-data';

export const getMemos = (): Memo[] => {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    
    const memos = JSON.parse(stored);
    // Convert date strings back to Date objects
    return memos.map((memo: any) => ({
      ...memo,
      createdAt: new Date(memo.createdAt),
      updatedAt: new Date(memo.updatedAt),
      lastEdited: memo.lastEdited ? new Date(memo.lastEdited) : undefined,
    }));
  } catch (error) {
    console.error('Error loading memos from localStorage:', error);
    return [];
  }
};

export const saveMemos = (memos: Memo[]): void => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memos));
  } catch (error) {
    console.error('Error saving memos to localStorage:', error);
  }
};

export const addMemo = (content: string): Memo => {
  const newMemo: Memo = {
    id: crypto.randomUUID(),
    content: content.trim(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  const memos = getMemos();
  const updatedMemos = [newMemo, ...memos]; // Add to beginning for timeline order
  saveMemos(updatedMemos);
  
  return newMemo;
};

export const updateMemo = (id: string, content: string): Memo | null => {
  const memos = getMemos();
  const memoIndex = memos.findIndex(memo => memo.id === id);
  
  if (memoIndex === -1) return null;
  
  const updatedMemo: Memo = {
    ...memos[memoIndex],
    content: content.trim(),
    updatedAt: new Date(),
    lastEdited: new Date(),
  };
  
  const updatedMemos = [...memos];
  updatedMemos[memoIndex] = updatedMemo;
  saveMemos(updatedMemos);
  
  return updatedMemo;
};

export const updateMemoDifficulty = (id: string, difficulty: 'easy' | 'medium' | 'stuck'): Memo | null => {
  const memos = getMemos();
  const memoIndex = memos.findIndex(memo => memo.id === id);
  
  if (memoIndex === -1) return null;
  
  const updatedMemo: Memo = {
    ...memos[memoIndex],
    difficulty,
    lastEdited: new Date(),
  };
  
  const updatedMemos = [...memos];
  updatedMemos[memoIndex] = updatedMemo;
  saveMemos(updatedMemos);
  
  return updatedMemo;
};

export const deleteMemo = (id: string): boolean => {
  const memos = getMemos();
  const filteredMemos = memos.filter(memo => memo.id !== id);
  
  if (filteredMemos.length === memos.length) return false;
  
  saveMemos(filteredMemos);
  return true;
};

