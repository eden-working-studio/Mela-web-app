// Mela locks the moment its page is hidden (screen off, app switch). One exception: while
// SHE opens the phone's gallery picker from Mela, the page is hidden too, and locking then
// would throw her out. allowHiddenOnce() lets exactly that one hide pass; it ends as soon
// as she is back (picked a file or cancelled).
let allow = false;

export function allowHiddenOnce() {
  allow = true;
  const back = () => {
    window.removeEventListener('focus', back);
    setTimeout(() => { allow = false; }, 500);
  };
  window.addEventListener('focus', back);
}

export const hiddenAllowed = () => allow;
