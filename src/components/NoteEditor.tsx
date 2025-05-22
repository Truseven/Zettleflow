
"use client";

import type { Note } from '@/app/types';
import { useNotes } from '@/contexts/NoteContext';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState } from 'react';
import { LinkSuggester } from './LinkSuggester';
import { Badge } from './ui/badge';
import { LinkIcon, XIcon, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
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
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';


export function NoteEditor() {
  const { selectedNote, updateNote, getNoteById, removeConnection, deleteNote, selectNote } = useNotes();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (selectedNote) {
      setTitle(selectedNote.title);
      setContent(selectedNote.content);
    } else {
      setTitle('');
      setContent('');
    }
  }, [selectedNote]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
  };

  const handleSave = () => {
    if (selectedNote) {
      updateNote(selectedNote.id, { title, content });
      toast({
        title: "Note Saved",
        description: `Note "${selectedNote.title}" (${selectedNote.id}) has been saved.`,
      });
    }
  };
  
  const handleRemoveLink = (e: React.MouseEvent, linkedNoteId: string) => {
    e.stopPropagation(); // Prevent badge click from triggering
    if (selectedNote) {
        removeConnection(selectedNote.id, linkedNoteId);
        toast({
          title: "Link Removed",
          description: `Link to note ${linkedNoteId} removed.`,
        });
    }
  }

  const handleDeleteConfirm = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedNote) {
      const noteIdToDelete = selectedNote.id;
      const noteTitleToDelete = selectedNote.title;
      deleteNote(noteIdToDelete);
      setIsDeleteDialogOpen(false);
      toast({
        title: "Note Deleted",
        description: `Note "${noteTitleToDelete}" (${noteIdToDelete}) and its children have been deleted.`,
        variant: "destructive",
      });
    }
  };


  if (!selectedNote) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center">
        <img src="https://placehold.co/300x200.png" alt="Placeholder" data-ai-hint="notebook empty" className="mb-4 rounded-md" />
        <h2 className="text-xl font-semibold text-foreground mb-2">No Note Selected</h2>
        <p className="text-muted-foreground">Select a note from the list or create a new one to start editing.</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-6">
        <div>
          <Label htmlFor="note-title" className="text-sm font-medium">Title</Label>
          <Input
            id="note-title"
            value={title}
            onChange={handleTitleChange}
            onBlur={handleSave} 
            className="mt-1 text-lg font-semibold"
            aria-label="Note title"
          />
        </div>

        <div>
          <Label htmlFor="note-content" className="text-sm font-medium">Content</Label>
          <Textarea
            id="note-content"
            value={content}
            onChange={handleContentChange}
            onBlur={handleSave} 
            className="mt-1 min-h-[300px] resize-x"
            placeholder="Start writing your note here..."
            aria-label="Note content"
          />
        </div>
        
        <div className="space-y-2">
            <h3 className="text-sm font-medium">Linked Notes (ID: {selectedNote.id})</h3>
            {selectedNote.linkedNoteIds.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                {selectedNote.linkedNoteIds.map(linkedId => {
                    const linkedNote = getNoteById(linkedId);
                    return (
                    <Badge 
                        key={linkedId} 
                        variant="secondary" 
                        className="group relative pr-7 cursor-pointer hover:bg-accent"
                        onClick={() => selectNote(linkedId)}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') selectNote(linkedId); }}
                        role="button"
                        tabIndex={0}
                        title={`Go to note ${linkedNote ? linkedNote.title : linkedId} (${linkedId})`}
                    >
                        <LinkIcon className="h-3 w-3 mr-1.5" />
                        {linkedNote ? `${linkedNote.title} (${linkedNote.id})` : linkedId}
                        <button 
                            onClick={(e) => handleRemoveLink(e, linkedId)} 
                            className="absolute right-1 top-1/2 -translate-y-1/2 opacity-50 group-hover:opacity-100 hover:text-destructive p-0.5 rounded-sm focus:outline-none focus:ring-1 focus:ring-ring"
                            title={`Remove link to ${linkedId}`}
                            aria-label={`Remove link to note ${linkedId}`}
                        >
                            <XIcon className="h-3 w-3" />
                        </button>
                    </Badge>
                    );
                })}
                </div>
            ) : (
                <p className="text-xs text-muted-foreground">No explicit links yet.</p>
            )}
        </div>

        <LinkSuggester currentNote={selectedNote} />

        <div className="flex justify-between items-center pt-4">
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive" disabled={!selectedNote}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete Note
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                    <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the note
                        <span className="font-semibold"> "{selectedNote.title}" ({selectedNote.id})</span>
                        , all of its child notes, and remove any links to it from other notes.
                    </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                    <AlertDialogCancel onClick={(e) => { e.stopPropagation(); setIsDeleteDialogOpen(false); }}>Cancel</AlertDialogCancel>
                    <AlertDialogAction 
                        onClick={handleDeleteConfirm} 
                        className={cn(
                        buttonVariants({ variant: "destructive" }),
                        "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    )}>
                        Confirm Delete
                    </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

          <Button onClick={handleSave} disabled={!selectedNote}>Save Note</Button>
        </div>
        <p className="text-xs text-muted-foreground text-right">
          Last updated: {new Date(selectedNote.updatedAt).toLocaleString()}
        </p>
      </div>
    </ScrollArea>
  );
}

