/* Mobile menu and gestures */
/* Native, keyboard-accessible bottom sheet. The caller owns the menu items. */
function attachTeeliSheet(button, sheet, onReset) {
  const media = matchMedia('(max-width: 980px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const content = sheet.querySelector('.ts-list');
  const head = sheet.querySelector('.ts-head');
  const close = head.querySelector('.ts-close');
  const lifetime = new AbortController();
  const opts = { signal: lifetime.signal };
  let timer,
    contact = null;

  function closeNow() {
    clearTimeout(timer);
    contact = null;
    if (!sheet.open) return;
    button.setAttribute('aria-expanded', 'false');
    sheet.close();
    sheet.classList.remove('ts-leaving');
    onReset?.();
  }
  function dismiss() {
    if (!sheet.open || sheet.classList.contains('ts-leaving')) return;
    if (reduced.matches) return closeNow();
    sheet.classList.add('ts-leaving');
    timer = setTimeout(closeNow, 250);
  }
  function show() {
    if (!media.matches || sheet.open) return;
    button.setAttribute('aria-expanded', 'true');
    sheet.showModal();
    close.focus({ preventScroll: true });
    content.scrollTop = 0;
  }
  function reveal(row) {
    requestAnimationFrame(() => {
      if (!sheet.open || !row.isConnected) return;
      const group = row.parentElement.getBoundingClientRect();
      const view = content.getBoundingClientRect();
      const delta =
        group.height >= view.height || group.top < view.top
          ? group.top - view.top
          : Math.max(0, group.bottom - view.bottom);
      if (delta) content.scrollBy({ top: delta, behavior: reduced.matches ? 'instant' : 'smooth' });
    });
  }
  button.addEventListener('click', show, opts);
  close.addEventListener('click', dismiss, opts);
  sheet.addEventListener(
    'cancel',
    (event) => {
      event.preventDefault();
      dismiss();
    },
    opts
  );
  sheet.addEventListener(
    'animationend',
    (e) => {
      if (e.target === sheet && e.animationName === 'ts-exit') closeNow();
    },
    opts
  );
  sheet.addEventListener(
    'click',
    (e) => {
      if (e.target !== sheet) return;
      const r = sheet.getBoundingClientRect();
      if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom) dismiss();
    },
    opts
  );
  head.addEventListener(
    'pointerdown',
    (e) => {
      if (e.target.closest('button') || !e.isPrimary) return;
      contact = { id: e.pointerId, y: e.clientY };
      head.setPointerCapture(e.pointerId);
    },
    opts
  );
  head.addEventListener(
    'pointerup',
    (e) => {
      if (contact?.id === e.pointerId && e.clientY - contact.y > 46) dismiss();
      contact = null;
    },
    opts
  );
  head.addEventListener(
    'pointercancel',
    () => {
      contact = null;
    },
    opts
  );
  media.addEventListener('change', closeNow, opts);
  window.addEventListener('pagehide', closeNow, opts);
  return {
    media,
    closeNow,
    reveal,
    isOpen: () => sheet.open,
    destroy() {
      lifetime.abort();
      clearTimeout(timer);
      if (sheet.open) sheet.close();
    },
  };
}

export function mountNavigation(root, modal) {
  const lifetime = new AbortController();
  const $ = (q) => root.querySelector(q);
  function listen(node, event, handler) {
    node.addEventListener(event, handler, { signal: lifetime.signal });
  }
  const nav = $('#nav'),
    trigger = $('.mobile');
  function foldGroups() {
    nav.querySelectorAll('.navtoggle').forEach((b) => {
      b.setAttribute('aria-expanded', 'false');
      b.nextElementSibling.hidden = true;
    });
  }
  const mobileMenu = attachTeeliSheet(trigger, $('#mobile-menu'), foldGroups);
  function placeNavigation() {
    mobileMenu.closeNow();
    foldGroups();
    if (mobileMenu.media.matches) $('#mobile-menu .ts-list').append(nav);
    else $('.navact').before(nav);
  }
  listen(mobileMenu.media, 'change', placeNavigation);
  placeNavigation();
  function hideMenu(keepNav = false) {
    foldGroups();
    if (!keepNav) mobileMenu.closeNow();
  }

  listen(root, 'click', (e) => {
    const b = e.target.closest('button,a');
    if (b === trigger) return;
    if (e.target.closest('.teeli-sheet') && !b?.closest('nav')) return;
    if (b?.matches('.navtoggle')) {
      const active = b.getAttribute('aria-expanded') === 'false';
      hideMenu(true);
      b.nextElementSibling.hidden = !active;
      b.setAttribute('aria-expanded', active);
      if (active && mobileMenu.media.matches) mobileMenu.reveal(b);
      return;
    }
    if (!e.target.closest('nav') || b) hideMenu();
  });
  listen(document, 'keydown', (e) => {
    if (e.key === 'Escape' && !modal.open && !mobileMenu.isOpen()) {
      const last = $('.navtoggle[aria-expanded="true"]');
      last?.focus();
      hideMenu();
    }
  });
  listen(document, 'focusin', (e) => {
    if (!e.target.closest('nav,.mobile,.teeli-sheet')) hideMenu();
  });

  listen(document, 'click', (e) => {
    if (!root.contains(e.target)) foldGroups();
  });
  return {
    hideMenu,
    destroy() {
      lifetime.abort();
      mobileMenu.destroy();
      if (nav.parentElement !== $('.topbar')) $('.navact').before(nav);
    },
  };
}
