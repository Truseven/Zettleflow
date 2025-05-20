
"use client";

import type { Note } from '@/app/types';
import { useNotes } from '@/contexts/NoteContext';
import { ScrollArea } from "@/components/ui/scroll-area";
import { NoteItem } from './NoteItem';
import { useMemo } from 'react';

interface NoteListProps {
  searchTerm: string;
}

interface HierarchicalNote extends Note {
  children: HierarchicalNote[];
  level: number;
}

export function NoteList({ searchTerm }: NoteListProps) {
  const { notes, selectedNote, selectNote } = useNotes();

  const filteredAndSortedNotes = useMemo(() => {
    const lowerSearchTerm = searchTerm.toLowerCase();
    const filtered = searchTerm
      ? notes.filter(
          note =>
            note.id.toLowerCase().includes(lowerSearchTerm) ||
            note.title.toLowerCase().includes(lowerSearchTerm) ||
            note.content.toLowerCase().includes(lowerSearchTerm)
        )
      : [...notes];
    
    return filtered.sort((a,b) => a.id.localeCompare(b.id, undefined, { numeric: true, sensitivity: 'base' }));
  }, [notes, searchTerm]);


  const hierarchicalNotes = useMemo(() => {
    const notesMap = new Map<string, HierarchicalNote>();
    const roots: HierarchicalNote[] = [];

    // Initialize map and children arrays
    filteredAndSortedNotes.forEach(note => {
      notesMap.set(note.id, { ...note, children: [], level: 0 });
    });

    // Build hierarchy
    notesMap.forEach(note => {
      if (note.parentId && notesMap.has(note.parentId)) {
        const parent = notesMap.get(note.parentId)!;
        parent.children.push(note);
      } else {
        roots.push(note);
      }
    });

    // Function to flatten the tree and set levels
    const flatten = (nodes: HierarchicalNote[], level = 0): HierarchicalNote[] => {
      let result: HierarchicalNote[] = [];
      nodes.forEach(node => {
        node.level = level;
        result.push(node);
        if (node.children.length > 0) {
          // Sort children before flattening
          node.children.sort((a,b) => a.id.localeCompare(b.id, undefined, { numeric: true, sensitivity: 'base' }));
          result = result.concat(flatten(node.children, level + 1));
        }
      });
      return result;
    };
    
    // Sort roots before flattening
    roots.sort((a,b) => a.id.localeCompare(b.id, undefined, { numeric: true, sensitivity: 'base' }));
    return flatten(roots);

  }, [filteredAndSortedNotes]);


  if (notes.length === 0) {
    return <p className="p-4 text-sm text-muted-foreground">No notes yet. Create one to get started!</p>;
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-2 space-y-1">
        {hierarchicalNotes.map(note => (
          <NoteItem
            key={note.id}
            note={note}
            level={note.level}
            onSelect={() => selectNote(note.id)}
            isSelected={selectedNote?.id === note.id}
          />
        ))}
      </div>
    </ScrollArea>
  );
}
