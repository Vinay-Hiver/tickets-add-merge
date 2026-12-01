import React, { useEffect, useState } from 'react';
import { Popover } from '../../components/Popover';
import { Icon } from '../../icons/Icon';

// Sentiment: Positive, Neutral or Negative (see data/sentiment.js). Icons from Figma: Tickets Add/Merge › 4143:2798.
export const SENTIMENTS = {
  positive: { label: 'Positive', icon: '/icons/sentiment-positive.svg' },
  neutral: { label: 'Neutral', icon: '/icons/sentiment-neutral.svg' },
  negative: { label: 'Negative', icon: '/icons/sentiment-negative.svg' },
};

// Hover open/close with a short delay, so the pointer can move from the trigger onto the flyout
function useHoverFlyout() {
  const ref = React.useRef(null);
  const [open, setOpen] = useState(false);
  const timer = React.useRef(0);
  const show = () => { clearTimeout(timer.current); setOpen(true); };
  const hide = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), 120); };
  useEffect(() => () => clearTimeout(timer.current), []);
  return { ref, open, setOpen, show, hide };
}

// The AI Sentiment Analysis flyout; display only, its edit and info icons do nothing yet. Clicks inside it stop here,
// so they don't reach the trigger (a chip, say) through the portal.
function SentimentFlyout({ value, hover }) {
  const s = SENTIMENTS[value] ?? SENTIMENTS.neutral;
  return (
    <Popover open={hover.open} onClose={() => hover.setOpen(false)} anchorRef={hover.ref} gap={8}>
      <div className="sentiment-flyout" onMouseEnter={hover.show} onMouseLeave={hover.hide} onClick={(e) => e.stopPropagation()}>
        <div className="sentiment-flyout__head">
          <span className="sentiment-flyout__title">AI Sentiment Analysis</span>
          <Icon name="edit" size={16} />
        </div>
        <div className="sentiment-flyout__row">
          <span className="sentiment-flyout__label">Current :</span>
          <span className="sentiment-flyout__value"><span className="sentiment-tag__icon"><img src={s.icon} alt="" /></span>{s.label}</span>
          <Icon name="info" size={16} />
        </div>
      </div>
    </Popover>
  );
}

/** Just the face, 16px, with the sentiment as its accessible name. Hovering it shows the same flyout as the tag. */
export function SentimentEmoji({ value }) {
  const s = SENTIMENTS[value] ?? SENTIMENTS.neutral;
  const hover = useHoverFlyout();
  return (
    <>
      <span ref={hover.ref} className="sentiment-tag__icon" role="img" aria-label={`${s.label} sentiment`} onMouseEnter={hover.show} onMouseLeave={hover.hide}><img src={s.icon} alt="" /></span>
      <SentimentFlyout value={value} hover={hover} />
    </>
  );
}

/** The sentiment tag. Hovering it (or the flyout) shows the AI Sentiment Analysis flyout. */
export function SentimentTag({ value }) {
  const s = SENTIMENTS[value] ?? SENTIMENTS.neutral;
  const hover = useHoverFlyout();
  return (
    <>
      <span ref={hover.ref} className={`sentiment-tag sentiment-tag--${value}`} onMouseEnter={hover.show} onMouseLeave={hover.hide}>
        <span className="sentiment-tag__icon"><img src={s.icon} alt="" /></span>
        {s.label}
      </span>
      <SentimentFlyout value={value} hover={hover} />
    </>
  );
}
