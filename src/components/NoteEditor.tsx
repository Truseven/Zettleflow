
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

export function NoteEditor() {
  const { selectedNote, updateNote, getNoteById, removeConnection } = useNotes();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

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
    }
  };
  
  const handleRemoveLink = (linkedNoteId: string) => {
    if (selectedNote) {
        removeConnection(selectedNote.id, linkedNoteId);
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
            onBlur={handleSave} // Save on blur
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
            onBlur={handleSave} // Save on blur
            className="mt-1 min-h-[calc(100vh-400px)] resize-none" // Adjusted height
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
                    <Badge key={linkedId} variant="secondary" className="group relative pr-7">
                        <LinkIcon className="h-3 w-3 mr-1.5" />
                        {linkedNote ? `${linkedId} - ${linkedNote.title}` : linkedId}
                        <button 
                            onClick={() => handleRemoveLink(linkedId)} 
                            className="absolute right-1 top-1/2 -translate-y-1/2 opacity-50 group-hover:opacity-100"
                            title={`Remove link to ${linkedId}`}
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

        <div className="flex justify-end pt-4">
          <Button onClick={handleSave}>Save Note</Button>
        </div>
        <p className="text-xs text-muted-foreground text-right">
          Last updated: {new Date(selectedNote.updatedAt).toLocaleString()}
        </p>
      </div>
    </ScrollArea>
  );
}
