// Which version of the prototype this page is. /ticket-notes.html is the same prototype, except a new note in a
// merged ticket's conversation always goes on the ticket (all conversations): no choice, just a line saying so.
export const NOTES_ALWAYS_ON_TICKET = typeof window !== 'undefined' && window.location.pathname.endsWith('/ticket-notes.html');

// The merge sheet as it was: assignee and status from the base only, no custom fields block, no assignee picker. On
// for every page on main; the new merge rules (#2, #5, #8 and the assignee picker) are on the new-items branch, where
// this is `NOTES_ALWAYS_ON_TICKET` (only /ticket-notes.html keeps the classic sheet).
export const CLASSIC_MERGE_SHEET = true;
