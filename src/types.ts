
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH';
export type NoteColor = 'white' | 'pink' | 'blue' | 'green' | 'yellow';

export interface Note {
  id: string;
  title: string;
  contentHtml: string;
  tags: string[];
  color: NoteColor;
  priority: Priority;
  pinned: boolean;
  archived: boolean;
  trashed: boolean;
  createdAt: string; // ISO
  updatedAt: string; // ISO
}

export interface SortOption {
  field: 'created' | 'updated' | 'priority';
  direction: 'asc' | 'desc';
}
