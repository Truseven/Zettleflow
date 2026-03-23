import { describe, it, expect } from 'vitest';
import { generateNewId } from './id-generator';
import type { Note } from '@/app/types';

const n = (id: string, parentId: string | null = null): Note => ({
  id,
  title: 't',
  content: '',
  createdAt: '',
  updatedAt: '',
  parentId,
  linkedNoteIds: [],
});

describe('generateNewId', () => {
  it('creates next top-level numeric id', () => {
    expect(generateNewId([n('1'), n('2')], null)).toBe('3');
  });

  it('creates 1 when no top-level notes', () => {
    expect(generateNewId([], null)).toBe('1');
  });

  it('creates first letter child under numeric parent', () => {
    expect(generateNewId([n('1')], '1')).toBe('1a');
  });

  it('creates next letter after existing children', () => {
    expect(generateNewId([n('1'), n('1a', '1')], '1')).toBe('1b');
  });

  it('creates numeric segment under letter-ending parent', () => {
    expect(generateNewId([n('1a')], '1a')).toBe('1a1');
  });

  it('throws when single-letter suffixes exhausted', () => {
    const children = Array.from({ length: 26 }, (_, i) =>
      n(`1${String.fromCharCode(97 + i)}`, '1')
    );
    expect(() => generateNewId(children, '1')).toThrow(/Cannot generate new child ID/);
  });
});
