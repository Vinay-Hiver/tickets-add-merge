// Sentiment: every conversation has one (Positive, Neutral or Negative). A ticket's is the least positive of its
// conversations', so one unhappy conversation makes the whole ticket Negative.
const ORDER = ['negative', 'neutral', 'positive'];

// Until the data carries one, a conversation gets a steady sentiment from its id.
export const conversationSentiment = (c) =>
  c?.sentiment ?? ['neutral', 'positive', 'negative'][[...String(c?.id ?? '')].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 3];

export const ticketSentiment = (conversations) =>
  conversations.map(conversationSentiment).reduce((least, s) => (ORDER.indexOf(s) < ORDER.indexOf(least) ? s : least), 'positive');
