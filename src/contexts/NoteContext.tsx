
"use client";

import type { Note } from '@/app/types';
import { generateNewId } from '@/lib/id-generator';
import type { Dispatch, ReactNode, SetStateAction} from 'react';
import { createContext, useContext, useEffect, useState } from 'react';

interface NoteContextType {
  notes: Note[];
  setNotes: Dispatch<SetStateAction<Note[]>>;
  selectedNote: Note | null;
  selectNote: (noteId: string | null) => void;
  addNote: (parentId: string | null) => Note;
  updateNote: (noteId: string, data: Partial<Omit<Note, 'id' | 'createdAt'>>) => void;
  deleteNote: (noteId: string) => void;
  addConnection: (fromNoteId: string, toNoteId: string) => void;
  removeConnection: (fromNoteId: string, toNoteId: string) => void;
  getNoteById: (noteId: string) => Note | undefined;
}

const NoteContext = createContext<NoteContextType | undefined>(undefined);

const initialNotes: Note[] = [
  { id: '1', title: 'Welcome to ZettelFlow', content: 'This is your first note. Start organizing your thoughts!', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), parentId: null, linkedNoteIds: ['2'] },
  { id: '2', title: 'How to Use ZettelFlow', content: 'Create notes, link them, and discover connections.', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), parentId: null, linkedNoteIds: ['1'] },
  { id: '1a', title: 'Linking Notes', content: 'You can link notes to create a web of knowledge. The AI can also suggest links.', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), parentId: '1', linkedNoteIds: [] },
];

export function NoteProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<Note[]>(() => {
    if (typeof window !== 'undefined') {
      const savedNotes = localStorage.getItem('zettelFlowNotes');
      return savedNotes ? JSON.parse(savedNotes) : initialNotes;
    }
    return initialNotes;
  });
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('zettelFlowNotes', JSON.stringify(notes));
    }
  }, [notes]);

  const selectNote = (noteId: string | null) => {
    setSelectedNoteId(noteId);
  };

  const getNoteById = (noteId: string) => notes.find(n => n.id === noteId);

  const addNote = (parentId: string | null) => {
    const newId = generateNewId(notes, parentId);
    const newNote: Note = {
      id: newId,
      title: 'New Note',
      content: '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      parentId,
      linkedNoteIds: [],
    };
    setNotes(prevNotes => [...prevNotes, newNote].sort((a,b) => a.id.localeCompare(b.id, undefined, { numeric: true, sensitivity: 'base' })));
    selectNote(newId);
    return newNote;
  };

  const updateNote = (noteId: string, data: Partial<Omit<Note, 'id' | 'createdAt'>>) => {
    setNotes(prevNotes =>
      prevNotes.map(note =>
        note.id === noteId ? { ...note, ...data, updatedAt: new Date().toISOString() } : note
      )
    );
  };

  const deleteNote = (noteId: string) => {
    setNotes(prevNotes => {
      // Also remove links pointing to this note and update parentage of children (make them top-level or delete - simplified: make top-level)
      return prevNotes
        .filter(note => note.id !== noteId)
        .map(note => ({
          ...note,
          linkedNoteIds: note.linkedNoteIds.filter(id => id !== noteId),
          parentId: note.parentId === noteId ? null : note.parentId, // Simplification: re-parent children to root
        }));
    });
    if (selectedNoteId === noteId) {
      selectNote(null);
    }
  };
  
  const addConnection = (fromNoteId: string, toNoteId: string) => {
    setNotes(prevNotes => prevNotes.map(note => {
      if (note.id === fromNoteId && !note.linkedNoteIds.includes(toNoteId)) {
        return { ...note, linkedNoteIds: [...note.linkedNoteIds, toNoteId] };
      }
      // Optional: Add reverse link for symmetry, or handle display of incoming links separately
      // if (note.id === toNoteId && !note.linkedNoteIds.includes(fromNoteId)) {
      //   return { ...note, linkedNoteIds: [...note.linkedNoteIds, fromNoteId] };
      // }
      return note;
    }));
  };

  const removeConnection = (fromNoteId: string, toNoteId: string) => {
    setNotes(prevNotes => prevNotes.map(note => {
      if (note.id === fromNoteId) {
        return { ...note, linkedNoteIds: note.linkedNoteIds.filter(id => id !== toNoteId) };
      }
      // Optional: Remove reverse link if symmetric links are maintained
      // if (note.id === toNoteId) {
      //  return { ...note, linkedNoteIds: note.linkedNoteIds.filter(id => id !== fromNoteId) };
      // }
      return note;
    }));
  };

  const selectedNote = selectedNoteId ? notes.find(note => note.id === selectedNoteId) || null : null;

  return (
    <NoteContext.Provider
      value={{
        notes,
        setNotes,
        selectedNote,
        selectNote,
        addNote,
        updateNote,
        deleteNote,
        addConnection,
        removeConnection,
        getNoteById,
      }}
    >
      {children}
    </NoteContext.Provider>
  );
}

export function useNotes() {
  const context = useContext(NoteContext);
  if (context === undefined) {
    throw new Error('useNotes must be used within a NoteProvider');
  }
  return context;
}
