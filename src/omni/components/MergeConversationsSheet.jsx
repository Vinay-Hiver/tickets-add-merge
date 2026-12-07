import React from 'react';
import { createPortal } from 'react-dom';
import { Avatar } from '../../components/Avatar';
import { Button } from '../../components/Button';
import { Checkbox } from '../../components/Checkbox';
import { Input } from '../../components/Input';
import { Modal, ModalNote, ModalText } from '../../components/Modal';
import { Popover } from '../../components/Popover';
import { Textarea } from '../../components/Textarea';
import { Tooltip } from '../../components/Tooltip';
import { Icon } from '../../icons/Icon';
import { sampleAssignees, statusOptions } from '../../patterns/RightPanel/data/options';
import { useConversationFields } from '../ConversationFields';
import { companyOf, domainOf } from '../data/companies';
import { mergeCustomFields, mergeStatus } from '../data/merge';
import { CUSTOM_FIELDS } from '../data/customFields';
import { CLASSIC_MERGE_SHEET } from '../pageVariant';
import './MergeConversationsSheet.css';

// Figma: Tickets Add/Merge › Merge conversations side sheet (4015:129) and its ticket title list (4020:9048).

const dateOf = (time) => time.split(',')[0]; // 'Feb 4, 02:45 PM' -> 'Feb 4'
const customerOf = (c) => c.messages?.[0]?.sender ?? c.sender;
const startedOn = (c) => dateOf(c.messages?.[0]?.time ?? c.time);

// The conversation picker: picking one makes its subject, assignee and status the ticket's. Nothing is picked at first.
// The list follows Figma 4020:9048 without its search (only a handful of emails are merged at once).
function TicketTitleSelect({ conversations, value, onChange }) {
  const { statusOf, assigneeNameOf } = useConversationFields();
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);

  const current = conversations.find((c) => c.id === value);
  const close = () => setOpen(false);
  const choose = (id) => { onChange(id); close(); };
  // The dropdown has focus when the sheet opens (the first thing to do is pick a conversation); Enter, Space or ↓ opens it
  React.useEffect(() => { ref.current?.querySelector('input')?.focus({ preventScroll: true }); }, []);
  const onKeyDown = (e) => {
    if (open || !['Enter', ' ', 'ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    setOpen(true);
  };

  return (
    <div className="mc-select-field">
      {/* The HOT dropdown field: a read-only Input with a chevron (Storybook › Input › Affixes) */}
      {/* The label, then what picking does, then the dropdown (the Input's own helper text would sit under it) */}
      <div className="mc-select-head">
        <span id="mc-select-label" className="hot-field__label">Select a conversation</span>
        <p id="mc-select-help" className="hot-field__helper mc-select-help">
          Title, assignee and status come from the conversation you select.{' '}
          {/* No page to go to yet */}
          <a href="#" className="mc-learn-more" onClick={(e) => e.preventDefault()}>Learn more</a>
        </p>
      </div>
      <div ref={ref} className="mc-select" onClick={() => setOpen((o) => !o)} onKeyDown={onKeyDown}>
        <Input
          size="md" fullWidth readOnly value={current?.subject ?? ''} placeholder="Select conversation"
          aria-labelledby="mc-select-label" aria-describedby="mc-select-help"
          suffix={<Icon name="chevrondown" size={16} />} aria-haspopup="listbox" aria-expanded={open}
        />
      </div>
      <Popover open={open} onClose={close} anchorRef={ref} matchAnchorWidth>
        <div className="mc-title-list" role="listbox" aria-label="Ticket title">
          {conversations.map((c) => {
            const status = statusOptions.find((o) => o.value === statusOf(c.id)) ?? statusOptions[0];
            return (
              <div
                key={c.id}
                role="option"
                aria-selected={c.id === value}
                tabIndex={0}
                className={`mc-title-option${c.id === value ? ' is-selected' : ''}`}
                onClick={() => choose(c.id)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(c.id); } }}
              >
                <div className="mc-title-option__text">
                  <span className="mc-title-option__subject">{c.subject}</span>
                  <span className="mc-title-option__meta">{customerOf(c)} • {startedOn(c)}</span>
                </div>
                <div className="mc-title-option__chips">
                  <span className="mc-chip"><Icon name={status.icon} size={12} />{status.label}</span>
                  <span className="mc-chip"><Icon name="assigned" size={12} />{assigneeNameOf(c.id) ?? 'Unassigned'}</span>
                </div>
              </div>
            );
          })}
        </div>
      </Popover>
    </div>
  );
}

// Before a conversation is picked, Title, Assignee and Status show a subtle grey dash
const Pending = () => <span className="mc-pending" aria-label="Not picked yet">-</span>;

function TicketRow({ icon, label, children, top }) {
  return (
    <div className={`mc-ticket-row${top ? ' mc-ticket-row--top' : ''}`}>
      <span className="mc-ticket-row__label"><Icon name={icon} size={14} />{label}</span>
      <div className="mc-ticket-row__value">{children}</div>
    </div>
  );
}

// Step 1, when merging from an open conversation (Figma 4029:19413): the conversation being merged, then the
// conversations it can merge into. Hovering a card turns its mail icon into a checkbox and its date into an
// open-in-new-tab button. A fixed card (the conversation being merged or added) only gets the open button.
// `note`: an extra line at the bottom of the card (e.g. why the AI suggests it)
export function PickCard({ conversation: c, fixed, selected, onToggle, note }) {
  const { statusOf, assigneeNameOf } = useConversationFields();
  const status = statusOptions.find((o) => o.value === statusOf(c.id)) ?? statusOptions[0];
  const classes = ['mc-pick-card', fixed && 'mc-pick-card--fixed', selected && 'is-selected'].filter(Boolean).join(' ');
  const interactive = fixed ? {} : {
    role: 'checkbox',
    'aria-checked': selected,
    tabIndex: 0,
    onClick: onToggle,
    onKeyDown: (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); onToggle(); } },
  };
  return (
    <div className={classes} {...interactive}>
      <div className="mc-pick-card__top">
        <span className="mc-pick-card__name">
          <span className="mc-pick-card__lead">
            <span className="mc-pick-card__icon"><Icon name="mailbox" size={14} /></span>
            {!fixed && (
              <span className="mc-pick-card__check" onClick={(e) => e.stopPropagation()}>
                <Checkbox checked={!!selected} onChange={onToggle} aria-label={`Select ${c.subject}`} />
              </span>
            )}
          </span>
          {customerOf(c)}
        </span>
        <span className="mc-pick-card__date">{dateOf(c.time)}</span>
        {/* No action yet: opening in a new tab is left to development */}
        <Tooltip content="Open conversation in a new tab" placement="left">
          <button type="button" className="mc-email__open" aria-label="Open conversation in a new tab" onClick={(e) => e.stopPropagation()}>
            <Icon name="newtab" size={14} />
          </button>
        </Tooltip>
      </div>
      <div className="mc-email__bottom">
        <span className="mc-email__subject">{c.subject}</span>
        <span className="mc-email__preview">{c.preview}</span>
      </div>
      <div className="mc-pick-card__chips">
        <span className="mc-chip"><Icon name={status.icon} size={12} />{status.label}</span>
        <span className="mc-chip"><Icon name="assigned" size={12} />{assigneeNameOf(c.id) ?? 'Unassigned'}</span>
      </div>
      {note}
    </div>
  );
}

/** A filter chip from the design. The filters don't filter yet. */
export function FilterChip({ icon, children }) {
  return (
    <button type="button" className="mc-filter">
      {icon && <Icon name={icon} size={14} />}
      {children}
      <Icon name="chevrondown" size={14} />
    </button>
  );
}

function PickStep({ source, candidates, others, onCancel, onNext }) {
  const [query, setQuery] = React.useState('');
  const [picked, setPicked] = React.useState([]);
  const toggle = (id) => setPicked((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const q = query.trim().toLowerCase();
  const matches = (c) => !q || `${customerOf(c)} ${c.messages?.[0]?.email ?? ''} ${c.subject} ${c.preview}`.toLowerCase().includes(q);
  const shown = candidates.filter(matches);
  const domain = domainOf(source);
  // Searching for a conversation from another customer explains why it can't be merged.
  const elsewhere = q && shown.length === 0 && others.some(matches);
  const empty = elsewhere
    ? `That conversation isn't from ${companyOf(source)} (${domain}). Only conversations from the same domain can be merged.`
    : q ? `No conversation from ${domain} matches "${query.trim()}".`
    : `There are no other conversations from ${domain} in this inbox.`;

  return (
    <>
      <div className="mc-body mc-body--pick">
        <section className="mc-pick-section">
          <h3 className="mc-pick-label">Merge conversation</h3>
          <PickCard conversation={source} fixed />
        </section>
        <section className="mc-pick-section mc-pick-section--into">
          <h3 className="mc-pick-label">Merge into</h3>
          <div className="mc-card mc-pick">
            <Input search size="md" fullWidth placeholder="Search conversation" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search conversation" />
            <div className="mc-filters">
              <FilterChip icon="flag">Status</FilterChip>
              <FilterChip icon="tag">Tag</FilterChip>
            </div>
            <div className="mc-pick__results">
              <p className="mc-pick__caption">{q ? 'Results' : 'Recent conversations'}</p>
              {shown.length > 0 ? (
                <div className="mc-pick__list">
                  {shown.map((c) => <PickCard key={c.id} conversation={c} selected={picked.includes(c.id)} onToggle={() => toggle(c.id)} />)}
                </div>
              ) : (
                <p className={`mc-pick__empty${elsewhere ? ' mc-pick__empty--error' : ''}`}>
                  {elsewhere && <Icon name="alerttriangle" size={14} />}{empty}
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
      <footer className="mc-footer mc-footer--pick">
        <span className="mc-footer__count">{picked.length} {picked.length === 1 ? 'conversation' : 'conversations'} selected</span>
        <div className="mc-footer__actions">
          <Button variant="secondary" size="sm" onClick={onCancel}>Cancel</Button>
          <Button variant="primary" size="sm" disabled={picked.length === 0} onClick={() => onNext([source, ...candidates.filter((c) => picked.includes(c.id))])}>Next</Button>
        </div>
      </footer>
    </>
  );
}

/**
 * Side sheet for "Merge conversations" in the bulk actions panel (Figma 4023:10700). `conversations` are the ticked
 * emails (all from one domain, so one inbox). Assignee and status come from the ticket title's conversation;
 * tags and custom fields are still merged from all of them on Merge (not shown here). Merge and Cancel both close it.
 */
export default function MergeConversationsSheet({ conversations: preselected, source, candidates = [], others = [], onClose, onMerge }) {
  const { assigneeOf, statusOf, customFieldsOf } = useConversationFields();
  // Merging from an open conversation (`source`) starts with step 1, picking what to merge it with. Merging ticked cards
  // from the list starts straight at the ticket preview.
  const [picked, setPicked] = React.useState(source ? null : preselected);
  const conversations = picked ?? [];
  // No conversation is picked to start with: the ticket's title, assignee, status and custom fields stay empty until one is
  const [titleId, setTitleId] = React.useState(null);
  // The new ticket's description (optional), as in Create / Convert to ticket
  const [description, setDescription] = React.useState('');
  // Description starts as a link, so the conversations list below sits higher up
  const [descOpen, setDescOpen] = React.useState(false);
  // Custom fields, editable before merging (as in Convert to ticket). Each starts from the base's own value (empty stays
  // empty) and starts over when the base changes.
  const pickedFields = React.useMemo(() => (titleId ? mergeCustomFields(conversations, titleId, customFieldsOf) : CUSTOM_FIELDS), [conversations, titleId, customFieldsOf]);
  const [fieldValues, setFieldValues] = React.useState({});
  React.useEffect(() => {
    setFieldValues(Object.fromEntries(pickedFields.map((f) => [f.id, f.value ?? ''])));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [titleId, picked]);
  const [closing, setClosing] = React.useState(false);
  // The confirm modal: hidden, showing ('in') or fading out ('out'). The sheet and the modal take turns: one fades
  // out completely before the other fades in (timings in the CSS), so both are never fully visible together.
  const [confirm, setConfirm] = React.useState('hidden');

  const exit = (fn) => { setClosing(true); setTimeout(fn, 320); }; // matches the exit animation in the CSS
  const openConfirm = () => setConfirm('in');
  const cancelConfirm = () => { setConfirm('out'); setTimeout(() => setConfirm('hidden'), 101); }; // the sheet fades back in 1ms after the modal has gone
  const dismiss = () => (confirm === 'in' ? cancelConfirm() : exit(onClose));
  React.useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') dismiss(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Assignee: always the base's. No assignee on the base means an unassigned ticket.
  const base = conversations.find((c) => c.id === titleId);
  const assignee = base && sampleAssignees.find((x) => x.value === assigneeOf(titleId));
  // Status: the base's, unless it's Closed while another conversation is still open or pending
  const ticketStatus = !base ? null : CLASSIC_MERGE_SHEET ? { value: statusOf(titleId), fromId: titleId } : mergeStatus(conversations, titleId, statusOf);
  const statusFrom = ticketStatus && ticketStatus.fromId !== titleId ? conversations.find((c) => c.id === ticketStatus.fromId) : null;
  const status = ticketStatus && (statusOptions.find((o) => o.value === ticketStatus.value) ?? statusOptions[0]);

  return createPortal(
    <div className={`mc-backdrop${closing ? ' is-closing' : ''}`} onMouseDown={(e) => { if (e.target === e.currentTarget) dismiss(); }}>
      <aside className={`mc-sheet${confirm !== 'hidden' ? ' is-faded' : ''}`} aria-hidden={confirm !== 'hidden'} role="dialog" aria-modal="true" aria-labelledby="mc-title">
        <header className="mc-header">
          <div>
            <h2 id="mc-title" className="mc-header__title">Merge conversations into a new ticket</h2>
          </div>
          <Button variant="ghost" size="sm" iconOnly aria-label="Close" onClick={() => exit(onClose)}>
            <Icon name="close" size={16} />
          </Button>
        </header>

        {picked === null ? (
          <PickStep source={source} candidates={candidates} others={others} onCancel={() => exit(onClose)} onNext={(list) => { setTitleId(null); setPicked(list); }} />
        ) : (
        <>
        <div className="mc-body">
          <section>
            <h3 className="mc-section-title">Ticket preview</h3>
            <div className="mc-card mc-ticket">
              <TicketTitleSelect conversations={conversations} value={titleId} onChange={setTitleId} />
              <div className="mc-ticket__fields">
                {/* Empty until a conversation is picked */}
                <TicketRow icon="ticket" label="Ticket title">
                  {base ? <span className="mc-ticket-row__text">{base.subject}</span> : <Pending />}
                </TicketRow>
                <TicketRow icon="assigned" label="Assignee">
                  {!base ? <Pending /> : assignee ? <><Avatar initial={assignee.label[0]} size="small" color={assignee.color} showStatus />{assignee.label.replace(/ \(Me\)$/, '')}</> : 'Unassigned'}
                </TicketRow>
                <TicketRow icon="flag" label="Status">
                  {status ? <><Icon name={status.icon} size={16} />{status.label}</> : <Pending />}
                  {/* The base is Closed, but another conversation isn't: say why the ticket isn't Closed */}
                  {statusFrom && (
                    <Tooltip content={"Some conversations you’re merging are still active, so the ticket isn’t closed"} placement="top">
                      <span className="mc-ticket__info" tabIndex={0} aria-label={"Some conversations you’re merging are still active, so the ticket isn’t closed"}><Icon name="info" size={14} /></span>
                    </Tooltip>
                  )}
                </TicketRow>
              </div>
              {!CLASSIC_MERGE_SHEET && <div className="mc-ticket__divider" />}
              {!CLASSIC_MERGE_SHEET && <div className="mc-ticket__cf">
                <p className="mc-ticket__cf-title">Custom fields</p>
                {pickedFields.map((f) => (
                  <div key={f.id} className="mc-ticket__cf-row">
                    <span className="mc-ticket-row__label"><Icon name={f.kind === 'number' ? 'hashnumber' : 'text'} size={14} />{f.label}</span>
                    <div className="mc-ticket__cf-value">
                      {/* Before a conversation is picked: disabled, with "-" as for title, assignee and status */}
                      <Input
                        size="sm" fullWidth placeholder={base ? 'Empty' : '-'} aria-label={f.label}
                        inputMode={f.kind === 'number' ? 'decimal' : undefined}
                        value={fieldValues[f.id] ?? ''} disabled={!base}
                        onChange={(e) => setFieldValues((v) => ({ ...v, [f.id]: e.target.value }))}
                      />
                    </div>
                  </div>
                ))}
              </div>}
              <div className="mc-ticket__divider" />
              {descOpen ? (
                <Textarea label="Description" placeholder="Add a description" fullWidth rows={3} autoFocus value={description} onChange={(e) => setDescription(e.target.value)} />
              ) : (
                <button type="button" className="mc-add-link" onClick={() => setDescOpen(true)}>
                  <Icon name="add" size={14} />Add description
                </button>
              )}
            </div>
          </section>

          <section>
            <h3 className="mc-section-title">Conversations in this ticket</h3>
            <p className="mc-section-subtitle">Each conversation keeps its own email thread and notes.</p>
            <div className="mc-emails">
              {conversations.map((c) => (
                <div key={c.id} className="mc-email">
                  <div className="mc-email__top">
                    <span className="mc-email__name"><Icon name="mailbox" size={14} />{customerOf(c)}</span>
                    {/* The date gives way to the open button on hover */}
                    <span className="mc-email__time">{dateOf(c.time)}</span>
                    {/* No action yet: opening in a new tab is left to development */}
                    <Tooltip content="Open conversation in a new tab" placement="left">
                      <button type="button" className="mc-email__open" aria-label="Open conversation in a new tab">
                        <Icon name="newtab" size={14} />
                      </button>
                    </Tooltip>
                  </div>
                  <div className="mc-email__bottom">
                    <span className="mc-email__subject">{c.subject}</span>
                    <span className="mc-email__preview">{c.preview}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <footer className="mc-footer">
          <Button variant="secondary" size="sm" onClick={() => exit(onClose)}>Cancel</Button>
          {/* Merging needs the conversation the ticket is made from */}
          <Button variant="primary" size="sm" disabled={!base} onClick={openConfirm}>Merge</Button>
        </footer>
        </>
        )}
      </aside>

      {/* Storybook › Modal › With note, on the same backdrop as the sheet */}
      {confirm !== 'hidden' && (
        <div className={`mc-confirm${confirm === 'out' ? ' is-leaving' : ''}`}>
          <Modal
            width={500}
            title="Merge conversations?"
            onClose={cancelConfirm}
            actions={<>
              <Button variant="secondary" size="sm" onClick={cancelConfirm}>Cancel</Button>
              <Button variant="primary" size="sm" onClick={() => exit(() => onMerge(titleId, conversations, description, CLASSIC_MERGE_SHEET ? undefined : fieldValues))}>Merge and create ticket</Button>
            </>}
          >
            <ModalText>You’re about to merge {conversations.length} conversations into a new ticket.</ModalText>
            <ModalNote>Once merged, you can’t separate or remove these conversations from the ticket.</ModalNote>
          </Modal>
        </div>
      )}
    </div>,
    document.body,
  );
}
