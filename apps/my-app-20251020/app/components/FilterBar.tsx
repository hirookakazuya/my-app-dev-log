'use client';

import { useState } from 'react';

export type FilterType = 'all' | 'stuck' | 'recent';

interface FilterBarProps {
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  memosCount: {
    all: number;
    stuck: number;
    recent: number;
  };
}

export default function FilterBar({ activeFilter, onFilterChange, memosCount }: FilterBarProps) {
  const filters = [
    { key: 'all' as FilterType, label: 'All', count: memosCount.all },
    { key: 'stuck' as FilterType, label: 'Stuck', count: memosCount.stuck },
    { key: 'recent' as FilterType, label: 'Recent', count: memosCount.recent },
  ];

  return (
    <div className="filter-bar">
      <div className="filter-bar-content">
        {filters.map((filter) => (
          <button
            key={filter.key}
            className={`filter-btn ${activeFilter === filter.key ? 'active' : ''}`}
            onClick={() => onFilterChange(filter.key)}
            title={`Show ${filter.label.toLowerCase()} memos`}
          >
            <span className="filter-label">{filter.label}</span>
            <span className="filter-count">{filter.count}</span>
          </button>
        ))}
        
        {activeFilter !== 'all' && (
          <button
            className="filter-clear-btn"
            onClick={() => onFilterChange('all')}
            title="Clear filter"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
