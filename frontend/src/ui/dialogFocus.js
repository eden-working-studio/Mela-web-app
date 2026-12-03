// Focus for pop-ups (PIN sheet, file viewer, SOS choices…), for keyboard and TalkBack users:
// on open, focus moves into the pop-up; Tab stays inside it; on close, focus goes back to
// where it was. Use as a ref: <div role="dialog" ref={dialogFocus}>. (React 19 runs the
// returned function when the pop-up closes.)
const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

export function dialogFocus(node) {
  if (!node) return undefined;
  const before = document.activeElement;
  queueMicrotask(() => {
    if (node.contains(document.activeElement)) return; // an autoFocus field already has it
    const first = node.querySelector(FOCUSABLE);
    if (first) first.focus();
    else { node.tabIndex = -1; node.focus(); }
  });
  const trap = (e) => {
    if (e.key !== 'Tab') return;
    const list = [...node.querySelectorAll(FOCUSABLE)];
    if (!list.length) return;
    const first = list[0];
    const last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  node.addEventListener('keydown', trap);
  return () => {
    node.removeEventListener('keydown', trap);
    if (before?.isConnected) before.focus?.();
  };
}
