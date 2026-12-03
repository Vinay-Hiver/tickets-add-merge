import React from 'react';
import { TicketRightPanel } from '../../patterns/RightPanel/ChannelRightPanel';
import { useConversationFields } from '../ConversationFields';
import { useCurrentUser } from '../CurrentUser';
import { fieldChangeHandlers } from '../fieldActivity';
import { conversationsData } from '../data/emailConversations';
import { CUSTOM_FIELDS } from '../data/customFields';
import { TAGS } from '../data/tags';
import { companyOf, domainOf } from '../data/companies';
import { frtOf, rtOf } from '../data/sla';
import { useEmailNotes } from '../EmailNotesStore';
import { formatNoteTime } from './notes/EmailNotes';
import { SUPPORT_EMAIL, seedNotes } from './ConversationDetail';
import CloseTicketModal, { unrespondedOf } from './CloseTicketModal';
import { CO_ASSIGNEE_PEOPLE, NORA_ID, setCoAssignee, useCoAssigneeDemo } from '../coAssigneeDemo';

// The right panel of a merged ticket. The ticket's values are its own (set at merge, editable here); in an email's tab
// that email's contact and old assignee/status follow (its notes and activity are in the thread). Everything comes from the prototype's data.

const customerEmailOf = (c) => c.customerEmail ?? c.messages?.[0]?.email;
export default function TicketPanel({ ticket, emailTab, inboxName }) {
  const fields = useConversationFields();
  const demo = useCoAssigneeDemo();
  const { user } = useCurrentUser();
  const id = String(ticket.id);
  // After a merge, assignee, status, tags and custom fields belong to the ticket: changes are logged on the ticket
  // and show on its Overview. Each conversation's own thread only gets the merge row.
  const { changeAssignee, changeStatus, changeTags, changeCustomField } = fieldChangeHandlers({ fields, user, id });
  const domain = domainOf(ticket);
  const fromDomain = conversationsData.filter((c) => domainOf(c) === domain);
  const email = ticket.emails.find((e) => String(e.id) === emailTab);
  const customer = email && customerEmailOf(email);

  // Closing the ticket while some of its conversations have no reply yet asks first (CloseTicketModal), with an
  // optional reply that goes to each of those conversations before it closes.
  const { threads, setThreads } = useEmailNotes();
  const [closing, setClosing] = React.useState(null); // the unreplied conversations while the modal is open
  const onStatusChange = (value) => {
    const waiting = value === 'closed' ? unrespondedOf(ticket, threads) : [];
    if (waiting.length) setClosing(waiting);
    else changeStatus(value);
  };
  const closeTicket = (text) => {
    if (text) {
      const now = new Date();
      setThreads((all) => {
        const next = { ...all };
        closing.forEach((c, i) => {
          const key = String(c.id);
          const reply = {
            id: `reply-${now.getTime()}-${i}`,
            sender: user.name,
            email: SUPPORT_EMAIL,
            time: formatNoteTime(now),
            at: now.getTime(),
            initial: user.name.charAt(0),
            avatarColor: `var(--pastel${user.color.charAt(0).toUpperCase()}${user.color.slice(1)}BorderDefault)`,
            body: text,
          };
          const t = next[key] || { notes: seedNotes(c), pin: null };
          next[key] = { ...t, replies: [...(t.replies ?? []), reply] };
        });
        return next;
      });
    }
    changeStatus('closed');
    setClosing(null);
  };

  return (
    <>
    <TicketRightPanel
      inboxName={inboxName}
      ticketId={ticket.ticketId}
      ticketKey={id}
      sla={rtOf(ticket)}
      assignee={fields.assigneeOf(id)}
      onAssigneeChange={changeAssignee}
      status={fields.statusOf(id)}
      onStatusChange={onStatusChange}
      tagOptions={TAGS}
      tags={fields.tagsOf(id)}
      onTagsChange={changeTags}
      customFields={CUSTOM_FIELDS.map((f) => ({ ...f, value: fields.customFieldsOf(id)[f.id] }))}
      onCustomFieldChange={changeCustomField}
      account={{
        name: companyOf(ticket),
        domain,
        contacts: new Set(fromDomain.map(customerEmailOf)).size,
        conversations: fromDomain.length,
      }}
      conversation={email && {
        subject: email.subject,
        sla: frtOf(email),
        assignee: fields.assigneeOf(email.id),
        status: fields.statusOf(email.id),
        // Co-assignee demo: Nora's co-assignee stays on her conversation inside the ticket
        ...(email.id === NORA_ID ? { coAssignee: demo.coAssigneeOf(email.id), onCoAssigneeChange: (v) => setCoAssignee(email.id, v), coAssigneePeople: CO_ASSIGNEE_PEOPLE } : {}),
        contact: {
          name: email.messages[0]?.sender ?? email.sender,
          email: customer,
          account: companyOf(email),
          conversations: conversationsData.filter((c) => customerEmailOf(c) === customer).length,
        },
      }}
    />
    {closing && <CloseTicketModal ticket={ticket} conversations={closing} onCancel={() => setClosing(null)} onClose={closeTicket} />}
    </>
  );
}
