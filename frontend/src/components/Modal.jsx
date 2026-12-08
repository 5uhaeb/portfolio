import { useEffect, useId, useRef } from 'react';

export default function Modal({ open, onClose, children, title, wide = false }) {
  const titleId = useId();
  const dialog = useRef(null);

  useEffect(() => {
    if (!open || !dialog.current) return;
    const element = dialog.current;
    const previousFocus = document.activeElement;
    const formerOverflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      if (element.open) element.close();
      document.body.style.overflow = formerOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [open]);

  function keepFocus(event) {
    if (event.key !== 'Tab') return;
    const candidates = event.currentTarget.querySelectorAll('a[href], button, input, select, textarea, [tabindex]');
    const controls = Array.from(candidates).filter(control => control.tabIndex >= 0 && !control.disabled && control.getClientRects().length);
    const first = controls[0], last = controls.at(-1);
    const active = document.activeElement;
    const wrap = event.shiftKey ? active === first : active === last;
    if (wrap) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }

  if (!open) return null;
  return <dialog ref={dialog} aria-labelledby={titleId} className={`portfolio-dialog ${wide ? 'dialog-wide' : ''}`}
    onKeyDown={keepFocus}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="dialog-content">
      <header className="dialog-header">
        <h2 id={titleId}>{title}</h2>
        <button type="button" className="btn" aria-label="Close dialog" onClick={onClose}>Close</button>
      </header>
      <div className="dialog-body">{children}</div>
    </div>
  </dialog>;
}
