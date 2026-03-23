import { describe, it, expect } from 'vitest';
import {
  parseStoredNotes,
  serializeNotes,
  normalizeSymmetricLinks,
} from './notes-storage';
import type { Note } from '@/app/types';

const baseNote = (overrides: Partial<Note> = {}): Note => ({
  id: '1',
  title: 'T',
  content: 'C',
  createdAt: '2020-01-01T00:00:00.000Z',
  updatedAt: '2020-01-01T00:00:00.000Z',
  parentId: null,
  linkedNoteIds: [],
  ...overrides,
});

describe('normalizeSymmetricLinks', () => {
  it('adds reverse link when only one direction exists', () => {
    const notes: Note[] = [
      baseNote({ id: '1', linkedNoteIds: ['2'] }),
      baseNote({ id: '2', linkedNoteIds: [] }),
    ];
    const out = normalizeSymmetricLinks(notes);
    expect(out.find((n) => n.id === '2')!.linkedNoteIds).toContain('1');
  });

  it('returns same reference when already symmetric', () => {
    const notes: Note[] = [
      baseNote({ id: '1', linkedNoteIds: ['2'] }),
      baseNote({ id: '2', linkedNoteIds: ['1'] }),
    ];
    const out = normalizeSymmetricLinks(notes);
    expect(out).toBe(notes);
  });
});

describe('parseStoredNotes', () => {
  it('parses legacy raw array', () => {
    const notes: Note[] = [
      baseNote({ id: '1', linkedNoteIds: ['2'] }),
      baseNote({ id: '2', linkedNoteIds: [] }),
    ];
    const raw = JSON.stringify(notes);
    const parsed = parseStoredNotes(raw);
    expect(parsed).not.toBeNull();
    expect(parsed!.find((n) => n.id === '2')!.linkedNoteIds).toContain('1');
  });

  it('parses versioned payload', () => {
    const notes: Note[] = [baseNote({ id: '1' })];
    const raw = serializeNotes(notes);
    const parsed = parseStoredNotes(raw);
    expect(parsed).not.toBeNull();
    expect(parsed![0].id).toBe('1');
  });

  it('returns null for invalid JSON', () => {
    expect(parseStoredNotes('not json')).toBeNull();
  });

  it('returns null for invalid shape', () => {
    expect(parseStoredNotes(JSON.stringify({ foo: 1 }))).toBeNull();
  });
});
