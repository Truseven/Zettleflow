
"use client";

import type { Note } from '@/app/types';
import { generateNewId } from '@/lib/id-generator';
import {
  parseStoredNotes,
  serializeNotes,
  ZETTELFLOW_STORAGE_KEY,
  parseImportPayload,
} from '@/lib/notes-storage';
import { ToastAction } from '@/components/ui/toast';
import { toast } from '@/hooks/use-toast';
import type { Dispatch, ReactNode, SetStateAction } from 'react';
import { createContext, useContext, useEffect, useState } from 'react';

function cloneNotesState(notes: Note[]): Note[] {
  return notes.map((n) => ({
    ...n,
    linkedNoteIds: [...n.linkedNoteIds],
  }));
}

interface NoteContextType {
  notes: Note[];
  setNotes: Dispatch<SetStateAction<Note[]>>;
  /** False until localStorage has been read (avoids flash of default seed data). */
  isStorageReady: boolean;
  selectedNote: Note | null;
  selectNote: (noteId: string | null) => void;
  addNote: (parentId: string | null) => Note;
  updateNote: (noteId: string, data: Partial<Omit<Note, 'id' | 'createdAt'>>) => void;
  deleteNote: (noteId: string) => void;
  addConnection: (fromNoteId: string, toNoteId: string) => void;
  removeConnection: (fromNoteId: string, toNoteId: string) => void;
  getNoteById: (noteId: string) => Note | undefined;
  /** JSON string suitable for download (versioned). */
  exportNotesJson: () => string;
  /** Replace all notes from an export file; validates and normalizes links. */
  importNotesJson: (json: string) => { ok: true } | { ok: false; error: string };
}

const NoteContext = createContext<NoteContextType | undefined>(undefined);

const initialNotes: Note[] = [
  { id: '1', title: 'Welcome to ZettelFlow', content: 'This is your first note. Start organizing your thoughts!', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), parentId: null, linkedNoteIds: ['2'] },
  { id: '2', title: 'How to Use ZettelFlow', content: 'Create notes, link them, and discover connections.', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), parentId: null, linkedNoteIds: ['1'] },
  { id: '1a', title: 'Linking Notes', content: 'You can link notes to create a web of knowledge.', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), parentId: '1', linkedNoteIds: [] },
];

export function NoteProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isStorageReady, setIsStorageReady] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(ZETTELFLOW_STORAGE_KEY);
    if (raw) {
      const parsed = parseStoredNotes(raw);
      if (parsed !== null) {
        setNotes(parsed);
      } else {
        localStorage.removeItem(ZETTELFLOW_STORAGE_KEY);
        setNotes(initialNotes);
      }
    } else {
      setNotes(initialNotes);
    }
    setIsStorageReady(true);
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (isHydrated && typeof window !== 'undefined') {
      localStorage.setItem(ZETTELFLOW_STORAGE_KEY, serializeNotes(notes));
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
    const snapshot = cloneNotesState(notes);
    const wasSelected = selectedNoteId === noteId;
    const deleted = notes.find((n) => n.id === noteId);

    setNotes(prevNotes => {
      return prevNotes
        .filter(note => note.id !== noteId)
        .map(note => ({
          ...note,
          linkedNoteIds: note.linkedNoteIds.filter(id => id !== noteId),
          parentId: note.parentId === noteId ? null : note.parentId,
        }));
    });
    if (wasSelected) {
      selectNote(null);
    }

    const { dismiss } = toast({
      title: 'Note deleted',
      description: deleted
        ? `"${deleted.title}" (${deleted.id}) was removed.`
        : 'The note was removed.',
      variant: 'destructive',
      action: (
        <ToastAction
          altText="Undo delete"
          onClick={() => {
            setNotes(snapshot);
            if (wasSelected && snapshot.some((n) => n.id === noteId)) {
              selectNote(noteId);
            }
            dismiss();
          }}
        >
          Undo
        </ToastAction>
      ),
    });
  };

  /** Bidirectional: both notes list each other in linkedNoteIds. */
  const addConnection = (fromNoteId: string, toNoteId: string) => {
    if (fromNoteId === toNoteId) return;
    setNotes(prevNotes => prevNotes.map(note => {
      if (note.id === fromNoteId && !note.linkedNoteIds.includes(toNoteId)) {
        return { ...note, linkedNoteIds: [...note.linkedNoteIds, toNoteId] };
      }
      if (note.id === toNoteId && !note.linkedNoteIds.includes(fromNoteId)) {
        return { ...note, linkedNoteIds: [...note.linkedNoteIds, fromNoteId] };
      }
      return note;
    }));
  };

  const removeConnection = (fromNoteId: string, toNoteId: string) => {
    const snapshot = cloneNotesState(notes);
    setNotes(prevNotes => prevNotes.map(note => {
      if (note.id === fromNoteId) {
        return { ...note, linkedNoteIds: note.linkedNoteIds.filter(id => id !== toNoteId) };
      }
      if (note.id === toNoteId) {
        return { ...note, linkedNoteIds: note.linkedNoteIds.filter(id => id !== fromNoteId) };
      }
      return note;
    }));

    const { dismiss } = toast({
      title: 'Link removed',
      description: 'The connection between the two notes was removed.',
      action: (
        <ToastAction
          altText="Undo remove link"
          onClick={() => {
            setNotes(snapshot);
            dismiss();
          }}
        >
          Undo
        </ToastAction>
      ),
    });
  };

  const exportNotesJson = () => serializeNotes(notes);

  const importNotesJson = (json: string): { ok: true } | { ok: false; error: string } => {
    const parsed = parseImportPayload(json);
    if (parsed === null) {
      return { ok: false, error: 'Invalid file: could not read notes. Expected JSON with a "notes" array or a legacy notes array.' };
    }
    if (parsed.length === 0) {
      return { ok: false, error: 'The file contains no notes.' };
    }
    setNotes(parsed);
    const sel = selectedNoteId;
    if (sel && !parsed.some((n) => n.id === sel)) {
      selectNote(null);
    }
    toast({
      title: 'Import complete',
      description: `Loaded ${parsed.length} note(s).`,
    });
    return { ok: true };
  };

  const selectedNote = selectedNoteId ? notes.find(note => note.id === selectedNoteId) || null : null;

  return (
    <NoteContext.Provider
      value={{
        notes,
        setNotes,
        isStorageReady,
        selectedNote,
        selectNote,
        addNote,
        updateNote,
        deleteNote,
        addConnection,
        removeConnection,
        getNoteById,
        exportNotesJson,
        importNotesJson,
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
