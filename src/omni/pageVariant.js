// Which version of the prototype this page is. /ticket-notes.html is the same prototype, except a new note in a
// merged ticket's conversation always goes on the ticket (all conversations): no choice, just a line saying so.
export const NOTES_ALWAYS_ON_TICKET = typeof window !== 'undefined' && window.location.pathname.endsWith('/ticket-notes.html');

// /ticket-notes.html also keeps the merge sheet as it was: assignee and status from the base only, no custom fields
// block, no assignee picker (the new merge rules are on the main prototype).
export const CLASSIC_MERGE_SHEET = NOTES_ALWAYS_ON_TICKET;
