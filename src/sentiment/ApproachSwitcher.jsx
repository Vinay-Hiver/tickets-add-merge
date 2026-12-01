import { Tabs } from '../components/Tabs';
import { SENTIMENT_APPROACHES, setSentimentApproach, useSentimentApproach } from '../omni/sentimentDemo';
import './sentiment.css';

// Floating at the bottom: which approach the ticket shows for each conversation's own sentiment
export default function ApproachSwitcher() {
  const value = useSentimentApproach();
  return (
    <div className="sentiment-switcher" role="region" aria-label="Conversation sentiment approach">
      <span className="sentiment-switcher__label">Conversation sentiment</span>
      <Tabs tabs={SENTIMENT_APPROACHES} value={value} onChange={setSentimentApproach} variant="filled" />
    </div>
  );
}
