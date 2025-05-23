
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
import { LinkIcon, XIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function NoteEditor() {
  const { selectedNote, updateNote, getNoteById, removeConnection, selectNote } = useNotes();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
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
    e.stopPropagation(); // Prevent badge click from triggering navigation
    if (selectedNote) {
        removeConnection(selectedNote.id, linkedNoteId);
        toast({
          title: "Link Removed",
          description: `Link to note ${linkedNoteId} removed.`,
        });
    }
  }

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

        <div className="flex justify-end items-center pt-4"> {/* Changed justify-between to justify-end */}
          <Button onClick={handleSave} disabled={!selectedNote}>Save Note</Button>
        </div>
        <p className="text-xs text-muted-foreground text-right">
          Last updated: {new Date(selectedNote.updatedAt).toLocaleString()}
        </p>
      </div>
    </ScrollArea>
  );
}
