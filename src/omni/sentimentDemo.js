import { useSyncExternalStore } from 'react';
import { SENTIMENT_DEMO } from './pageVariant';

// /sentiment.html: which approach shows each conversation's own sentiment inside a ticket. Elsewhere: none.
export const SENTIMENT_APPROACHES = [
  { value: 'chips-face', label: 'Chips A: face' },
  { value: 'chips-icon', label: 'Chips B: face as icon' },
  { value: 'chips-attention', label: 'Chips C: only Negative' },
  { value: 'thread-strip', label: 'Thread A: strip' },
  { value: 'thread-sender', label: 'Thread B: by the sender' },
  { value: 'thread-insight', label: 'Thread C: AI line' },
];

// The demo ticket: John Smith's conversation is the base; the ticket is Negative because Lisa Wong's is
export const DEMO_TICKET_IDS = [1, 44, 45];
export const DEMO_SENTIMENTS = { 1: 'neutral', 44: 'positive', 45: 'negative' };

let approach = SENTIMENT_DEMO ? 'chips-face' : null;
const listeners = new Set();
export const setSentimentApproach = (v) => { approach = v; listeners.forEach((l) => l()); };
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const useSentimentApproach = () => useSyncExternalStore(subscribe, () => approach);
