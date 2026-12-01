import { Table } from '../components/Table';
import './otherLinks.css';

// /otherlinks.html: every page of the prototype, with a line on what it is. The whole row opens the page, in a new tab.
const PAGES = [
  { url: '/', description: 'Main prototype: merge, add to ticket, notes, SLA' },
  { url: '/ticket-notes.html', description: 'Notes in a ticket always go on the ticket; classic merge sheet' },
  { url: '/sentiment.html', description: 'Ticket and conversation sentiment on one Airbnb ticket' },
  { url: '/co-assignee.html', description: 'Co-assignee’s view of a ticket; open beside /' },
  { url: '/concept.html', description: 'Intro slideshow: the ideal case' },
  { url: '/flows.html', description: 'Demo run sheet' },
];

export default function OtherLinks() {
  return (
    <main className="other-links">
      <h1 className="other-links__title">Other links</h1>
      <Table
        aria-label="Prototype pages"
        columns={[
          { key: 'url', header: 'URL', width: 240, render: (r) => <a className="other-links__url" href={r.url} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()}>{r.url}</a> },
          { key: 'description', header: 'Description' },
        ]}
        rows={PAGES}
        getRowId={(r) => r.url}
        onRowClick={(r) => window.open(r.url, '_blank', 'noopener')}
      />
    </main>
  );
}
