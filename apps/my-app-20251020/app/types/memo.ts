export interface Memo {
  id: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  difficulty?: 'easy' | 'medium' | 'stuck';
  lastEdited?: Date;
}

export interface MemoFormData {
  content: string;
}

