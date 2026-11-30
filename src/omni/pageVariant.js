// Which version of the prototype this page is. /ticket-notes.html is the same prototype, except a new note in a
// merged ticket's conversation always goes on the ticket (all conversations): no choice, just a line saying so.
export const NOTES_ALWAYS_ON_TICKET = typeof window !== 'undefined' && window.location.pathname.endsWith('/ticket-notes.html');

// /new-fixes.html has the new merge rules (status, custom fields, assignee picker). Every other page keeps the
// classic merge sheet: assignee and status from the base only, no custom fields block, no assignee picker.
export const NEW_MERGE_RULES = typeof window !== 'undefined' && window.location.pathname.endsWith('/new-fixes.html');
export const CLASSIC_MERGE_SHEET = !NEW_MERGE_RULES;
