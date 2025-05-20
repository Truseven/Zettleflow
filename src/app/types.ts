
export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string; // ISO string date
  updatedAt: string; // ISO string date
  parentId: string | null;
  linkedNoteIds: string[]; // IDs of notes this note explicitly links to
}
