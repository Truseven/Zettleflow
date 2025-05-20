
import type { Note } from '@/app/types';

// Helper to get the next character in sequence ('a' -> 'b', ..., 'z' -> 'aa' is not handled, simple 'z' is last)
function getNextChar(char: string): string {
  if (char === 'z') return 'a'; // Loop back or throw error, for simplicity loop
  return String.fromCharCode(char.charCodeAt(0) + 1);
}

export function generateNewId(notes: Note[], parentId: string | null): string {
  if (parentId === null) {
    // Top-level note
    const topLevelNotes = notes.filter(note => note.parentId === null);
    const numericIds = topLevelNotes.map(note => parseInt(note.id, 10)).filter(num => !isNaN(num));
    const maxId = numericIds.length > 0 ? Math.max(...numericIds) : 0;
    return (maxId + 1).toString();
  } else {
    // Child note
    const parentNote = notes.find(note => note.id === parentId);
    if (!parentNote) throw new Error('Parent note not found for ID generation');

    const children = notes.filter(note => note.parentId === parentId);
    
    const lastCharOfParent = parentId.charAt(parentId.length - 1);
    const parentEndsWithDigit = !isNaN(parseInt(lastCharOfParent, 10));

    if (parentEndsWithDigit || parentId.length === 0) { // Treat empty parentId similar to digit ending parent for root branching if needed, though current logic uses null for root.
      // Parent ends with a digit (e.g., "1", "1a1"), new segment is a letter
      const letterChildren = children
        .map(child => child.id.substring(parentId.length))
        .filter(segment => segment.length === 1 && segment >= 'a' && segment <= 'z');
      
      if (letterChildren.length === 0) return parentId + 'a';
      
      letterChildren.sort();
      const lastLetter = letterChildren[letterChildren.length - 1];
      return parentId + getNextChar(lastLetter);
    } else {
      // Parent ends with a letter (e.g., "1a", "1b1a"), new segment is a number
      const numericChildrenSegments = children
        .map(child => child.id.substring(parentId.length))
        .map(segment => parseInt(segment, 10))
        .filter(num => !isNaN(num) && num > 0);
      
      if (numericChildrenSegments.length === 0) return parentId + '1';

      const maxNumericSegment = Math.max(...numericChildrenSegments);
      return parentId + (maxNumericSegment + 1).toString();
    }
  }
}
