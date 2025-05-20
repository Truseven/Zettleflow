
"use client";

import type { Note } from '@/app/types';
import { useNotes } from '@/contexts/NoteContext';
import { suggestNoteConnections } from '@/ai/flows/suggest-note-connections';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from 'react';
import { Wand2, Link as LinkIcon, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from './ui/badge';

interface LinkSuggesterProps {
  currentNote: Note;
}

interface Suggestion {
  targetNoteId: string;
  targetNoteTitle: string;
  reason: string;
  isRelated: boolean;
}

export function LinkSuggester({ currentNote }: LinkSuggesterProps) {
  const { notes, addConnection, getNoteById } = useNotes();
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const { toast } = useToast();

  const handleSuggestLinks = async () => {
    setIsLoading(true);
    setSuggestions([]);
    const newSuggestions: Suggestion[] = [];

    const otherNotes = notes.filter(note => note.id !== currentNote.id);

    for (const otherNote of otherNotes) {
      // Avoid suggesting links to already linked notes
      if (currentNote.linkedNoteIds.includes(otherNote.id)) {
        continue;
      }
      try {
        const result = await suggestNoteConnections({
          currentNoteContent: `${currentNote.title}\n${currentNote.content}`,
          otherNoteContent: `${otherNote.title}\n${otherNote.content}`,
        });
        if (result.isRelated) {
          newSuggestions.push({
            targetNoteId: otherNote.id,
            targetNoteTitle: otherNote.title,
            reason: result.connectionSuggestion,
            isRelated: result.isRelated,
          });
        }
      } catch (error) {
        console.error(`Error suggesting connection with note ${otherNote.id}:`, error);
        toast({
          title: "Suggestion Error",
          description: `Could not get suggestion for note ${otherNote.id}.`,
          variant: "destructive",
        });
      }
    }
    setSuggestions(newSuggestions);
    setIsLoading(false);
    if (newSuggestions.length === 0 && otherNotes.length > 0) {
        toast({
            title: "No new relevant links found",
            description: "The AI couldn't find any new strong connections for this note.",
        });
    } else if (otherNotes.length === 0) {
        toast({
            title: "Not enough notes",
            description: "Create more notes to get link suggestions.",
        });
    }
  };

  const handleCreateLink = (targetNoteId: string) => {
    addConnection(currentNote.id, targetNoteId);
    // Remove this suggestion from the list
    setSuggestions(prev => prev.filter(s => s.targetNoteId !== targetNoteId));
    toast({
        title: "Link Created",
        description: `Successfully linked to note ${targetNoteId}.`
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wand2 className="h-5 w-5" />
          AI Link Suggester
        </CardTitle>
        <CardDescription>
          Discover potential connections between this note and others in your collection.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={handleSuggestLinks} disabled={isLoading} className="w-full">
          {isLoading ? 'Thinking...' : 'Suggest Connections'}
        </Button>
        {suggestions.length > 0 && (
          <div className="mt-4 space-y-3">
            <h4 className="font-medium">Suggested Links:</h4>
            {suggestions.map(suggestion => (
              <Card key={suggestion.targetNoteId} className="bg-secondary/50">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-semibold"> {/* Changed from p to div */}
                        Link with: <Badge variant="outline">{suggestion.targetNoteId} - {suggestion.targetNoteTitle}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">{suggestion.reason}</p>
                    </div>
                    {!currentNote.linkedNoteIds.includes(suggestion.targetNoteId) && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCreateLink(suggestion.targetNoteId)}
                            className="ml-2 shrink-0"
                        >
                            <LinkIcon className="h-4 w-4 mr-1.5" />
                            Create Link
                        </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
        { !isLoading && suggestions.length === 0 && notes.filter(n => n.id !== currentNote.id).length > 0 && (
             <p className="mt-4 text-sm text-muted-foreground text-center">
                Click "Suggest Connections" to see AI-powered recommendations.
             </p>
        )}
         { !isLoading && notes.filter(n => n.id !== currentNote.id).length === 0 && (
             <p className="mt-4 text-sm text-muted-foreground text-center">
                Create more notes to get link suggestions.
             </p>
        )}

      </CardContent>
    </Card>
  );
}
