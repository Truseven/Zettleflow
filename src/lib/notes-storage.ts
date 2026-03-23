import type { Note } from '@/app/types';

/** Bump when the persisted shape changes; migrations live in parseStoredNotes. */
export const NOTES_STORAGE_VERSION = 1 as const;

export const ZETTELFLOW_STORAGE_KEY = 'zettelFlowNotes';

export interface VersionedNotesPayload {
  version: number;
  notes: Note[];
}

function isNote(value: unknown): value is Note {
  if (value === null || typeof value !== 'object') return false;
  const o = value as Record<string, unknown>;
  return (
    typeof o.id === 'string' &&
    typeof o.title === 'string' &&
    typeof o.content === 'string' &&
    typeof o.createdAt === 'string' &&
    typeof o.updatedAt === 'string' &&
    (o.parentId === null || typeof o.parentId === 'string') &&
    Array.isArray(o.linkedNoteIds) &&
    o.linkedNoteIds.every((id: unknown) => typeof id === 'string')
  );
}

/**
 * Ensures every edge A→B has a matching B→A (Zettelkasten-style mutual links).
 */
export function normalizeSymmetricLinks(notes: Note[]): Note[] {
  const idSet = new Set(notes.map((n) => n.id));
  const adj = new Map<string, Set<string>>();
  for (const n of notes) {
    adj.set(n.id, new Set(n.linkedNoteIds.filter((id) => idSet.has(id))));
  }
  let changed = false;
  for (const n of notes) {
    const from = adj.get(n.id)!;
    for (const targetId of from) {
      const back = adj.get(targetId);
      if (back && !back.has(n.id)) {
        back.add(n.id);
        changed = true;
      }
    }
  }
  if (!changed) {
    return notes;
  }
  return notes.map((n) => ({
    ...n,
    linkedNoteIds: Array.from(adj.get(n.id)!).sort((a, b) =>
      a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' })
    ),
  }));
}

/**
 * Parse localStorage payload: supports legacy raw array or versioned object.
 */
export function parseStoredNotes(raw: string): Note[] | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }

  let notes: unknown[];

  if (Array.isArray(parsed)) {
    notes = parsed;
  } else if (
    parsed !== null &&
    typeof parsed === 'object' &&
    'notes' in parsed &&
    Array.isArray((parsed as VersionedNotesPayload).notes)
  ) {
    const v = (parsed as VersionedNotesPayload).version;
    if (typeof v !== 'number' || v < 1) {
      return null;
    }
    notes = (parsed as VersionedNotesPayload).notes;
    // Future: switch (v) { case 1: ... }
  } else {
    return null;
  }

  if (!notes.every(isNote)) {
    return null;
  }

  return normalizeSymmetricLinks(notes);
}

export function serializeNotes(notes: Note[]): string {
  const payload: VersionedNotesPayload = {
    version: NOTES_STORAGE_VERSION,
    notes,
  };
  return JSON.stringify(payload);
}

/** For export files and tests — same shape as localStorage v1. */
export function serializeNotesForExport(notes: Note[]): string {
  return serializeNotes(notes);
}

export function parseImportPayload(raw: string): Note[] | null {
  return parseStoredNotes(raw);
}
