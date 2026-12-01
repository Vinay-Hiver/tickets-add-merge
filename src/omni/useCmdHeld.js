import React from 'react';

// Typing in a field (input, textarea, rich text): ⌘ there is for shortcuts (⌘A, ⌘C…), not the demo highlights
const editing = () => {
  const el = document.activeElement;
  return !!el && ((el.tagName === 'INPUT' && !['checkbox', 'radio', 'button', 'submit'].includes(el.type)) || el.tagName === 'TEXTAREA' || el.isContentEditable);
};

/** True while ⌘ (Meta) is held, unless a text field has focus. For demo highlights: they show only while the presenter holds ⌘. */
export default function useCmdHeld() {
  const [held, setHeld] = React.useState(false);
  React.useEffect(() => {
    const down = (e) => { if (e.key === 'Meta' && !editing()) setHeld(true); };
    const up = (e) => { if (e.key === 'Meta') setHeld(false); };
    const off = () => setHeld(false);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', off);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', off);
    };
  }, []);
  return held;
}
