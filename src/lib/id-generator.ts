
import type { Note } from '@/app/types';

// The old getNextChar function is removed as its logic is incorporated and fixed within generateNewId.

export function generateNewId(notes: Note[], parentId: string | null): string {
  if (parentId === null) {
    // Top-level note (e.g., 1, 2, 3...)
    const topLevelNotes = notes.filter(note => note.parentId === null);
    const numericIds = topLevelNotes
      .map(note => {
        // Ensure that we only consider purely numeric IDs for maxId calculation.
        if (/^\d+$/.test(note.id)) {
          return parseInt(note.id, 10);
        }
        return NaN; // Treat non-purely-numeric IDs as NaN
      })
      .filter(num => !isNaN(num));

    const maxId = numericIds.length > 0 ? Math.max(0, ...numericIds) : 0; // Ensure maxId is at least 0
    return (maxId + 1).toString();
  } else {
    // Child note
    const children = notes.filter(note => note.parentId === parentId);
    const lastCharOfParent = parentId.charAt(parentId.length - 1);
    const parentEndsWithDigit = /^\d$/.test(lastCharOfParent);

    if (parentEndsWithDigit) {
      // Parent ends with a digit (e.g., "1", "1a1"), new segment is a letter 'a', 'b', ... 'z'
      const letterChildrenSegments = children
        .map(child => child.id.substring(parentId.length))
        .filter(segment => segment.length === 1 && segment >= 'a' && segment <= 'z');

      let nextLetter = 'a';
      if (letterChildrenSegments.length > 0) {
        letterChildrenSegments.sort(); // Ensure 'a' comes before 'b', etc.
        const highestExistingLetter = letterChildrenSegments[letterChildrenSegments.length - 1];

        if (highestExistingLetter === 'z') {
          // All single letters 'a' through 'z' used for this parent.
          // Throw an error as we cannot generate a new single-letter suffix.
          throw new Error(`Cannot generate new child ID for parent "${parentId}": all single letter suffixes ('a'-'z') are used.`);
        }
        nextLetter = String.fromCharCode(highestExistingLetter.charCodeAt(0) + 1);
      }
      return parentId + nextLetter;
    } else {
      // Parent ends with a letter (e.g., "1a", "1b1a"), new segment is a number 1, 2, 3...
      const numericChildrenSegments = children
        .map(child => child.id.substring(parentId.length))
        .map(segment => {
          if (/^\d+$/.test(segment)) { // Ensure segment is purely numeric before parsing
            return parseInt(segment, 10);
          }
          return NaN;
        })
        .filter(num => !isNaN(num) && num > 0); // Ensure segments are valid positive numbers

      let nextNumber = 1;
      if (numericChildrenSegments.length > 0) {
        const maxNumericSegment = Math.max(0, ...numericChildrenSegments); // Ensure max is at least 0
        nextNumber = maxNumericSegment + 1;
      }
      return parentId + nextNumber.toString();
    }
  }
}
