import React, { useEffect, useState } from 'react';
import { Popover } from '../../components/Popover';
import { Icon } from '../../icons/Icon';

// Sentiment: Positive, Neutral or Negative (see data/sentiment.js). Icons from Figma: Tickets Add/Merge › 4143:2798.
export const SENTIMENTS = {
  positive: { label: 'Positive', icon: '/icons/sentiment-positive.svg' },
  neutral: { label: 'Neutral', icon: '/icons/sentiment-neutral.svg' },
  negative: { label: 'Negative', icon: '/icons/sentiment-negative.svg' },
};

/** Just the face, 16px, with the sentiment as its accessible name. */
export function SentimentEmoji({ value }) {
  const s = SENTIMENTS[value] ?? SENTIMENTS.neutral;
  return <span className="sentiment-tag__icon" role="img" aria-label={`${s.label} sentiment`} title={s.label}><img src={s.icon} alt="" /></span>;
}

/**
 * The sentiment tag. Hovering it (or the flyout) shows the AI Sentiment Analysis flyout; display only, its edit and
 * info icons do nothing yet.
 */
export function SentimentTag({ value }) {
  const s = SENTIMENTS[value] ?? SENTIMENTS.neutral;
  const ref = React.useRef(null);
  const [open, setOpen] = useState(false);
  const timer = React.useRef(0);
  const show = () => { clearTimeout(timer.current); setOpen(true); };
  const hide = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), 120); };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <>
      <span ref={ref} className={`sentiment-tag sentiment-tag--${value}`} onMouseEnter={show} onMouseLeave={hide}>
        <span className="sentiment-tag__icon"><img src={s.icon} alt="" /></span>
        {s.label}
      </span>
      <Popover open={open} onClose={() => setOpen(false)} anchorRef={ref} gap={8}>
        <div className="sentiment-flyout" onMouseEnter={show} onMouseLeave={hide}>
          <div className="sentiment-flyout__head">
            <span className="sentiment-flyout__title">AI Sentiment Analysis</span>
            <Icon name="edit" size={20} />
          </div>
          <div className="sentiment-flyout__row">
            <span className="sentiment-flyout__label">Current :</span>
            <span className="sentiment-flyout__value"><span className="sentiment-tag__icon"><img src={s.icon} alt="" /></span>{s.label}</span>
            <Icon name="info" size={20} />
          </div>
        </div>
      </Popover>
    </>
  );
}
