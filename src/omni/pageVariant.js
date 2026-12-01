// Which version of the prototype this page is. /ticket-notes.html keeps the classic merge sheet (below).
export const TICKET_NOTES_PAGE = typeof window !== 'undefined' && window.location.pathname.endsWith('/ticket-notes.html');

// On every page, a new note in a merged ticket's conversation always goes on the ticket (all conversations): no choice,
// just a line saying so.
export const NOTES_ALWAYS_ON_TICKET = true;

// The merge rules (status stays open if another conversation is, custom fields filled from the others, assignee from
// the base) are on every page. Only /ticket-notes.html keeps the classic merge sheet: assignee and status from the base,
// no custom fields block.
export const CLASSIC_MERGE_SHEET = TICKET_NOTES_PAGE;

// /sentiment.html: one ticket (three Airbnb conversations) to compare where a conversation's own sentiment shows.
export const SENTIMENT_DEMO = typeof window !== 'undefined' && window.location.pathname.endsWith('/sentiment.html');
