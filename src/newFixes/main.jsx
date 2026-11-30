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

// /new-fixes.html: the prototype with the new merge rules for status, custom fields and assignee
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
    {import.meta.env.DEV && <Agentation appName="Omni Tickets - New fixes" />}
  </StrictMode>,
);
