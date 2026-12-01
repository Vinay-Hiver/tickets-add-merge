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
import ApproachSwitcher from './ApproachSwitcher.jsx';

// /sentiment.html: the prototype, opened on one ticket merged from three Airbnb conversations (Neutral, Positive,
// Negative, so the ticket is Negative), with a switcher for where each conversation's own sentiment shows.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MemoryRouter>
      <LinkedConversationsProvider>
        <ConversationFieldsProvider>
          <EmailNotesProvider>
            <CurrentUserProvider>
              <ConversationViewerProvider>
                <App />
                <ApproachSwitcher />
              </ConversationViewerProvider>
            </CurrentUserProvider>
          </EmailNotesProvider>
        </ConversationFieldsProvider>
      </LinkedConversationsProvider>
    </MemoryRouter>
    {import.meta.env.DEV && <Agentation appName="Omni Tickets - Sentiment" />}
  </StrictMode>,
);
