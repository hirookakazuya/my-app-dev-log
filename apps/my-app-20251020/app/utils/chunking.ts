export interface MemorizationCard {
  id: string;
  content: string;
  originalMemoId: string;
  cardIndex: number;
  totalCards: number;
}

export interface ChunkingOptions {
  delimiter: string;
  minChunkLength: number;
  maxChunkLength: number;
}

const DEFAULT_OPTIONS: ChunkingOptions = {
  delimiter: '\n\n', // Split on double newlines by default
  minChunkLength: 10,
  maxChunkLength: 500
};

/**
 * Splits text content into memorization cards based on delimiters
 */
export function chunkTextIntoCards(
  content: string, 
  memoId: string, 
  options: Partial<ChunkingOptions> = {}
): MemorizationCard[] {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  
  if (!content.trim()) {
    return [];
  }

  // Split by delimiter
  const chunks = content.split(opts.delimiter)
    .map(chunk => chunk.trim())
    .filter(chunk => chunk.length >= opts.minChunkLength);

  // If no chunks found with delimiter, try splitting by single newlines
  if (chunks.length <= 1) {
    const singleLineChunks = content.split('\n')
      .map(chunk => chunk.trim())
      .filter(chunk => chunk.length >= opts.minChunkLength);
    
    if (singleLineChunks.length > 1) {
      return singleLineChunks.map((chunk, index) => ({
        id: `${memoId}-card-${index}`,
        content: chunk,
        originalMemoId: memoId,
        cardIndex: index,
        totalCards: singleLineChunks.length
      }));
    }
  }

  // If still no good chunks, split by sentences
  if (chunks.length <= 1) {
    const sentences = content.split(/[.!?]+/)
      .map(sentence => sentence.trim())
      .filter(sentence => sentence.length >= opts.minChunkLength);
    
    if (sentences.length > 1) {
      return sentences.map((sentence, index) => ({
        id: `${memoId}-card-${index}`,
        content: sentence,
        originalMemoId: memoId,
        cardIndex: index,
        totalCards: sentences.length
      }));
    }
  }

  // If all else fails, split by character count
  if (chunks.length <= 1 && content.length > opts.maxChunkLength) {
    const charChunks: string[] = [];
    let start = 0;
    
    while (start < content.length) {
      let end = Math.min(start + opts.maxChunkLength, content.length);
      
      // Try to break at word boundary
      if (end < content.length) {
        const lastSpace = content.lastIndexOf(' ', end);
        if (lastSpace > start + opts.minChunkLength) {
          end = lastSpace;
        }
      }
      
      charChunks.push(content.slice(start, end).trim());
      start = end;
    }
    
    return charChunks.map((chunk, index) => ({
      id: `${memoId}-card-${index}`,
      content: chunk,
      originalMemoId: memoId,
      cardIndex: index,
      totalCards: charChunks.length
    }));
  }

  // Return the original chunks
  return chunks.map((chunk, index) => ({
    id: `${memoId}-card-${index}`,
    content: chunk,
    originalMemoId: memoId,
    cardIndex: index,
    totalCards: chunks.length
  }));
}

/**
 * Combines all memos and creates memorization cards from them
 */
export function createMemorizationCardsFromMemos(memos: any[], options: Partial<ChunkingOptions> = {}): MemorizationCard[] {
  const allCards: MemorizationCard[] = [];
  
  memos.forEach(memo => {
    const cards = chunkTextIntoCards(memo.content, memo.id, options);
    allCards.push(...cards);
  });
  
  return allCards;
}

/**
 * Gets available delimiters for chunking
 */
export function getAvailableDelimiters(): { value: string; label: string }[] {
  return [
    { value: '\n\n', label: 'Double newlines (paragraphs)' },
    { value: '\n', label: 'Single newlines' },
    { value: '.', label: 'Periods (sentences)' },
    { value: ';', label: 'Semicolons' },
    { value: '---', label: 'Three dashes' },
    { value: '***', label: 'Three asterisks' },
    { value: '###', label: 'Three hashes' }
  ];
}
