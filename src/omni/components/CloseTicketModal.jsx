import React from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../../components/Button';
import { Modal, ModalText } from '../../components/Modal';
import { Textarea } from '../../components/Textarea';
import './CloseTicketModal.css';
import { SUPPORT_EMAIL } from './ConversationDetail';

// Closing a merged ticket while some of its conversations have no reply from support yet. The agent may be looking at
// one conversation and close the ticket thinking it's done, so this says how many are still waiting, with an optional
// reply that goes to each of them before the ticket closes.

/** A ticket's conversations whose latest email (sent replies included) is from the customer: nobody has replied yet. */
export const unrespondedOf = (ticket, threads) => (ticket?.emails ?? []).filter((e) => {
  const latest = [...e.messages, ...(threads[String(e.id)]?.replies ?? [])].pop();
  return !!latest && latest.email !== SUPPORT_EMAIL;
});

export default function CloseTicketModal({ ticket, conversations, onCancel, onClose }) {
  const [reply, setReply] = React.useState('');
  const many = conversations.length > 1;
  const text = reply.trim();
  return createPortal(
    <div className="ctm-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <Modal
        width={500}
        title={`Close ${ticket.ticketId}?`}
        onClose={onCancel}
        actions={<>
          <Button variant="secondary" size="sm" onClick={onCancel}>Cancel</Button>
          <Button variant="primary" size="sm" onClick={() => onClose(text)}>{text ? 'Send and close' : 'Close ticket'}</Button>
        </>}
      >
        <ModalText>
          {conversations.length} {many ? 'conversations' : 'conversation'} in this ticket {many ? 'haven’t' : 'hasn’t'} been replied to yet.
        </ModalText>
        <Textarea
          fullWidth
          label={many ? 'Reply to all of them (optional)' : 'Reply (optional)'}
          placeholder="For example: We’ve resolved your issue. Let us know if you need anything else."
          helperText={many ? 'The same reply goes to each of them, then the ticket closes.' : 'The reply goes to that conversation, then the ticket closes.'}
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          rows={4}
        />
      </Modal>
    </div>,
    document.body,
  );
}
