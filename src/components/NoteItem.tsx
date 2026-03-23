
"use client";

import type { Note } from '@/app/types';
import { useNotes } from '@/contexts/NoteContext';
import { cn } from '@/lib/utils';
import { FileText, PlusCircle, Trash2 } from 'lucide-react';
import { Button, buttonVariants } from './ui/button'; // Added buttonVariants import
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useState } from 'react';

interface NoteItemProps {
  note: Note;
  level: number;
  onSelect: () => void;
  isSelected: boolean;
}

export function NoteItem({ note, level, onSelect, isSelected }: NoteItemProps) {
  const { addNote, deleteNote } = useNotes();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const handleAddNewChild = (e: React.MouseEvent) => {
    e.stopPropagation();
    addNote(note.id);
  };

  const handleDeleteConfirm = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent selection or other triggers
    deleteNote(note.id);
    setIsDeleteDialogOpen(false);
  };

  const handleDialogTriggerClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent selecting the note when clicking the trigger
  }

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
      <div className="flex items-center gap-2 truncate flex-grow min-w-0">
        <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
        <span className="truncate" title={`${note.id} - ${note.title}`}>{note.id} - {note.title}</span>
      </div>
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ml-2">
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleAddNewChild} title={`Add child note to ${note.title} (${note.id})`}>
          <PlusCircle className="h-4 w-4" />
        </Button>
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogTrigger asChild onClick={handleDialogTriggerClick}>
            <Button variant="ghost" size="icon" className="h-7 w-7" title={`Delete note ${note.title} (${note.id})`}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent onClick={(e) => e.stopPropagation()}>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will delete the note
                <span className="font-semibold"> "{note.title}" ({note.id})</span>
                , all of its child notes, and remove any links to it from other notes. You can use{' '}
                <strong>Undo</strong> in the notification right after deleting.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={(e) => { e.stopPropagation(); setIsDeleteDialogOpen(false); }}>Cancel</AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleDeleteConfirm} 
                className={cn(
                  buttonVariants({ variant: "destructive" }),
                  "bg-destructive text-destructive-foreground hover:bg-destructive/90" // Ensure destructive styles are explicitly applied if needed
              )}>
                Confirm Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
