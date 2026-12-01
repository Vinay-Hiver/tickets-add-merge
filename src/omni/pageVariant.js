// Which version of the prototype this page is. /ticket-notes.html is the same prototype, except a new note in a
// merged ticket's conversation always goes on the ticket (all conversations): no choice, just a line saying so.
export const NOTES_ALWAYS_ON_TICKET = typeof window !== 'undefined' && window.location.pathname.endsWith('/ticket-notes.html');

// The merge rules (status stays open if another conversation is, custom fields filled from the others, assignee from
// the base) are on every page. Only /ticket-notes.html keeps the classic merge sheet: assignee and status from the base,
// no custom fields block. (/new-fixes.html is now the same as /.)
export const CLASSIC_MERGE_SHEET = NOTES_ALWAYS_ON_TICKET;

// /sentiment.html: one ticket (three Airbnb conversations) to compare where a conversation's own sentiment shows.
export const SENTIMENT_DEMO = typeof window !== 'undefined' && window.location.pathname.endsWith('/sentiment.html');
