import { parseTime } from './relativeTime';
import { CUSTOM_FIELDS } from './customFields';

// How merging emails into a ticket combines their values. The merge side sheet previews these,
// and App uses them to build the ticket.

// Tags: every tag on any of the conversations (a union), in the order the conversations are listed.
export const mergeTags = (conversations, tagsOf) => [...new Set(conversations.flatMap((c) => tagsOf(c.id)))];

// The rule for values at merge: empty never beats a value. The base (the ticket title's conversation) wins when it
// has one; when it's empty, the newest other conversation that has one fills it.
const newestFirst = (conversations) => [...conversations].sort((x, y) => parseTime(y.time) - parseTime(x.time));
const filled = (v) => v !== undefined && v !== null && v !== '' && v !== 'none';
const ordered = (conversations, baseId) => {
  const base = conversations.find((c) => c.id === baseId);
  return [base, ...newestFirst(conversations.filter((c) => c.id !== baseId))].filter(Boolean);
};

// Assignee: { value, fromId } ('none' when nobody has one). `fromId` is the conversation it came from.
export const mergeAssignee = (conversations, baseId, assigneeOf) => {
  const from = ordered(conversations, baseId).find((c) => filled(assigneeOf(c.id)));
  return { value: from ? assigneeOf(from.id) : 'none', fromId: from?.id };
};

// Status: { value, fromId }. The base's status, unless the base is Closed while another conversation isn't: then
// the most active of the others (Open, else Pending), from the newest such conversation. All Closed stays Closed.
export const mergeStatus = (conversations, baseId, statusOf) => {
  const base = statusOf(baseId);
  if (base !== 'closed') return { value: base, fromId: baseId };
  const others = newestFirst(conversations.filter((c) => c.id !== baseId));
  const from = others.find((c) => statusOf(c.id) === 'open') ?? others.find((c) => statusOf(c.id) === 'pending');
  return from ? { value: statusOf(from.id), fromId: from.id } : { value: 'closed', fromId: baseId };
};

// Custom fields: each field with its picked `value`, the conversation it came from (`fromId`) and the other values
// the conversations have for it (`others`: [{ value, fromId }], different from the picked one).
export const mergeCustomFields = (conversations, baseId, customFieldsOf) => {
  const list = ordered(conversations, baseId);
  return CUSTOM_FIELDS.map((field) => {
    const withValue = list.filter((c) => filled(customFieldsOf(c.id)[field.id]));
    const from = withValue[0];
    const value = from ? customFieldsOf(from.id)[field.id] : undefined;
    const others = [];
    withValue.slice(1).forEach((c) => {
      const v = customFieldsOf(c.id)[field.id];
      if (v !== value && !others.some((o) => o.value === v)) others.push({ value: v, fromId: c.id });
    });
    return { ...field, value, fromId: from?.id, others };
  });
};

// 'Nov 9, 02:45 PM' -> a timestamp, so messages can be ordered (shown dates have no year).
export const timestampOf = (time) => parseTime(time);

const nowClock = () => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

/**
 * A ticket holding `emails`: every message from every email, newest first, plus the emails themselves (newest first)
 * for the ticket's Overview and email tabs. The card's time and preview come from the newest message.
 */
export const assembleTicket = (ticket, emails) => {
  const messages = emails
    .flatMap((c) => c.messages.map((m) => ({ ...m, id: `${c.id}-${m.id}` })))
    .sort((a, b) => timestampOf(b.time) - timestampOf(a.time));
  const newest = messages[0];
  return {
    ...ticket,
    mergedFrom: emails.map((c) => c.id),
    time: newest?.time ?? ticket.time,
    preview: newest ? newest.body.replace(/\s+/g, ' ').trim() : ticket.preview,
    threadCount: messages.length,
    messages,
    emails: [...emails].sort((a, b) => timestampOf(b.time) - timestampOf(a.time)),
  };
};

/**
 * The ticket made from merged emails. It takes the title (subject), sender and inbox view of the conversation picked
 * as the ticket title.
 */
export const buildMergedTicket = (conversations, primaryId) => {
  const primary = conversations.find((c) => c.id === primaryId) ?? conversations[0];
  return assembleTicket({
    ...primary,
    id: `ticket-${Date.now()}`,
    ticketId: `TKT#${Math.floor(100 + Math.random() * 900)}`,
    customerEmail: primary.messages[0]?.email,
    mergedAt: nowClock(),
  }, conversations);
};

/**
 * `ticket` with `conversation` added. A ticket that was never merged holds just its own conversation, so that becomes
 * its first email. The ticket keeps its id, ID, title, assignee and status.
 */
export const addToTicket = (ticket, conversation) => {
  const emails = ticket.emails ?? [{ ...ticket, ticketId: undefined }];
  return assembleTicket({
    ...ticket,
    customerEmail: ticket.customerEmail ?? ticket.messages[0]?.email,
    mergedAt: nowClock(),
  }, [...emails, conversation]);
};
