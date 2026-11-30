import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { Agentation } from 'agentation';
import '../tokens/tokens.css';
import '../tokens/typography.css';
import '../index.css';
import '../omni/index.css';
import App from '../omni/App.jsx';
import { CurrentUserProvider } from '../omni/CurrentUser.jsx';
import { LinkedConversationsProvider } from '../omni/LinkedConversations.jsx';
import { ConversationFieldsProvider } from '../omni/ConversationFields.jsx';
import { EmailNotesProvider } from '../omni/EmailNotesStore.jsx';
import { ConversationViewerProvider } from '../omni/components/viewer/ConversationViewer.jsx';

// /ticket-notes.html: the prototype as it is, except notes in a merged ticket's conversations always go on the ticket
// (see omni/pageVariant.js). A MemoryRouter, so the app's "/" route works at this address.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MemoryRouter>
      <LinkedConversationsProvider>
        <ConversationFieldsProvider>
          <EmailNotesProvider>
            <CurrentUserProvider>
              <ConversationViewerProvider>
                <App />
              </ConversationViewerProvider>
            </CurrentUserProvider>
          </EmailNotesProvider>
        </ConversationFieldsProvider>
      </LinkedConversationsProvider>
    </MemoryRouter>
    {import.meta.env.DEV && <Agentation appName="Omni Tickets - Ticket notes" />}
  </StrictMode>,
);
