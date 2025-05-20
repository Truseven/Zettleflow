
"use client";

import type { Note } from '@/app/types';
import { useNotes } from '@/contexts/NoteContext';
import { cn } from '@/lib/utils';
import { FileText, PlusCircle, Trash2 } from 'lucide-react';
import { Button } from './ui/button';

interface NoteItemProps {
  note: Note;
  level: number;
  onSelect: () => void;
  isSelected: boolean;
}

export function NoteItem({ note, level, onSelect, isSelected }: NoteItemProps) {
  const { addNote, deleteNote } = useNotes();

  const handleAddNewChild = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent selecting the note when clicking the button
    addNote(note.id);
  };

  const handleDeleteNote = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent selecting the note when clicking the button
    if (window.confirm(`Are you sure you want to delete note "${note.title}" (${note.id})? This will also delete all its children.`)) {
      deleteNote(note.id);
    }
  };

  return (
    <div
      onClick={onSelect}
      className={cn(
        "group flex items-center justify-between p-2 rounded-md cursor-pointer hover:bg-accent",
        isSelected && "bg-accent"
      )}
      style={{ paddingLeft: `${0.5 + level * 1}rem` }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onSelect()}
      aria-selected={isSelected}
    >
      <div className="flex items-center gap-2 truncate">
        <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
        <span className="truncate" title={note.title}>{note.id} - {note.title}</span>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleAddNewChild} title={`Add child note to ${note.title} (${note.id})`}>
          <PlusCircle className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleDeleteNote} title={`Delete note ${note.title} (${note.id})`}>
          {/* Temporarily removed text-destructive for diagnosis */}
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
