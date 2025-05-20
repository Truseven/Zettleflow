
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
  // Initialize with initialNotes for both server and client's first render.
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load notes from localStorage only on the client, after initial hydration.
  useEffect(() => {
    const savedNotes = localStorage.getItem('zettelFlowNotes');
    if (savedNotes) {
      try {
        const parsedNotes = JSON.parse(savedNotes);
        // Basic validation to ensure it's an array and not empty if initialNotes isn't
        if (Array.isArray(parsedNotes)) {
          setNotes(parsedNotes);
        } else {
          // If data is malformed, stick with initialNotes and potentially clear bad localStorage
          localStorage.removeItem('zettelFlowNotes');
        }
      } catch (error) {
        console.error("Failed to parse notes from localStorage, using initial notes.", error);
        localStorage.removeItem('zettelFlowNotes'); // Clear potentially corrupted data
        // `notes` state already holds `initialNotes`
      }
    }
    setIsHydrated(true); // Mark hydration as complete for localStorage operations
  }, []);

  // Save notes to localStorage whenever they change, but only if hydrated.
  useEffect(() => {
    if (isHydrated && typeof window !== 'undefined') {
      localStorage.setItem('zettelFlowNotes', JSON.stringify(notes));
    }
  }, [notes, isHydrated]);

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
      return prevNotes
        .filter(note => note.id !== noteId)
        .map(note => ({
          ...note,
          linkedNoteIds: note.linkedNoteIds.filter(id => id !== noteId),
          parentId: note.parentId === noteId ? null : note.parentId,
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
      return note;
    }));
  };

  const removeConnection = (fromNoteId: string, toNoteId: string) => {
    setNotes(prevNotes => prevNotes.map(note => {
      if (note.id === fromNoteId) {
        return { ...note, linkedNoteIds: note.linkedNoteIds.filter(id => id !== toNoteId) };
      }
      return note;
    }));
  };

  const selectedNote = selectedNoteId ? notes.find(note => note.id === selectedNoteId) || null : null;

  // To prevent rendering components that depend on localStorage until notes are loaded client-side
  // you might conditionally render children or show a loader, but for this fix,
  // just ensuring state consistency is key. The brief display of initialNotes before localStorage
  // data loads is often acceptable. For now, we'll let children render immediately.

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
