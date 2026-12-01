import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../tokens/tokens.css';
import '../tokens/typography.css';
import '../index.css';
import OtherLinks from './OtherLinks.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <OtherLinks />
  </StrictMode>,
);
