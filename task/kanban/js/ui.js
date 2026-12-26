// Small UI primitives: action menu, toasts, live announcements, dialog helpers.
import { esc } from './utils.js';

/* ---------- Live region ---------- */
const announcer = () => document.getElementById('announcer');
export function announce(msg) {
  const el = announcer();
  el.textContent = '';
  // Re-set on next frame so repeated messages are still read.
  requestAnimationFrame(() => { el.textContent = msg; });
}

/* ---------- Dialogs ---------- */
export function wireDialog(dialog) {
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close('cancel'); // backdrop click
    if (e.target.closest('[data-close]')) dialog.close('cancel');
  });
}

/* ---------- Menu ---------- */
let openState = null;

export function closeMenu({ restoreFocus = true } = {}) {
  if (!openState) return;
  const { menu, anchor, onDoc } = openState;
  document.removeEventListener('pointerdown', onDoc, true);
  window.removeEventListener('resize', onDoc);
  window.removeEventListener('scroll', onDoc, true);
  menu.remove();
  anchor.setAttribute('aria-expanded', 'false');
  openState = null;
  if (restoreFocus && anchor.isConnected) anchor.focus();
}

/**
 * items: [{ label, onSelect, disabled, danger, icon, separator, hint }]
 */
export function openMenu(anchor, items, { label = 'Actions' } = {}) {
  if (openState?.anchor === anchor) { closeMenu(); return; }
  closeMenu({ restoreFocus: false });

  const menu = document.createElement('div');
  menu.className = 'menu';
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-label', label);
  menu.innerHTML = items.map((it, i) => it.separator
    ? '<div class="menu-sep" role="separator"></div>'
    : `<button type="button" role="menuitem" class="menu-item${it.danger ? ' is-danger' : ''}" data-i="${i}" ${it.disabled ? 'aria-disabled="true"' : ''} tabindex="-1">
        ${it.icon || ''}<span>${esc(it.label)}</span>${it.hint ? `<kbd>${esc(it.hint)}</kbd>` : ''}
      </button>`).join('');
  document.body.appendChild(menu);

  // Position below the anchor, clamped into the viewport.
  const r = anchor.getBoundingClientRect();
  const mw = menu.offsetWidth; const mh = menu.offsetHeight;
  let left = Math.min(r.right - mw, window.innerWidth - mw - 8);
  left = Math.max(8, left);
  let top = r.bottom + 6;
  if (top + mh > window.innerHeight - 8) top = Math.max(8, r.top - mh - 6);
  menu.style.left = `${left}px`;
  menu.style.top = `${top}px`;

  const buttons = [...menu.querySelectorAll('.menu-item')];
  const enabled = buttons.filter((b) => !b.hasAttribute('aria-disabled'));
  const focusAt = (i) => enabled[(i + enabled.length) % enabled.length]?.focus();

  menu.addEventListener('keydown', (e) => {
    const i = enabled.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); focusAt(i + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); focusAt(i - 1); }
    else if (e.key === 'Home') { e.preventDefault(); focusAt(0); }
    else if (e.key === 'End') { e.preventDefault(); focusAt(enabled.length - 1); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeMenu(); }
    else if (e.key === 'Tab') { e.preventDefault(); closeMenu(); }
  });
  menu.addEventListener('click', (e) => {
    const btn = e.target.closest('.menu-item');
    if (!btn || btn.hasAttribute('aria-disabled')) return;
    const item = items[Number(btn.dataset.i)];
    closeMenu({ restoreFocus: !item.keepsFocus });
    item.onSelect?.();
  });

  const onDoc = (e) => {
    if (e.type === 'pointerdown' && (menu.contains(e.target) || anchor.contains(e.target))) return;
    closeMenu({ restoreFocus: false });
  };
  document.addEventListener('pointerdown', onDoc, true);
  window.addEventListener('resize', onDoc);
  window.addEventListener('scroll', onDoc, true);

  anchor.setAttribute('aria-expanded', 'true');
  openState = { menu, anchor, onDoc };
  focusAt(0);
}

/* ---------- Toasts ---------- */
export function toast(message, { actionLabel, onAction, duration = 6000 } = {}) {
  const region = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<p>${esc(message)}</p>${actionLabel ? `<button type="button" class="toast-action">${esc(actionLabel)}</button>` : ''}
    <button type="button" class="icon-btn toast-close" aria-label="Dismiss notification"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <span class="toast-timer" style="animation-duration:${duration}ms"></span>`;
  region.appendChild(el);

  let remaining = duration; let started = Date.now(); let timer;
  const dismiss = () => {
    clearTimeout(timer);
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 200);
  };
  const start = () => { started = Date.now(); timer = setTimeout(dismiss, remaining); el.classList.remove('is-paused'); };
  const pause = () => { clearTimeout(timer); remaining -= Date.now() - started; el.classList.add('is-paused'); };
  el.addEventListener('pointerenter', pause);
  el.addEventListener('pointerleave', start);
  el.addEventListener('focusin', pause);
  el.addEventListener('focusout', (e) => { if (!el.contains(e.relatedTarget)) start(); });
  el.querySelector('.toast-close').addEventListener('click', dismiss);
  el.querySelector('.toast-action')?.addEventListener('click', () => { dismiss(); onAction?.(); });

  // Keep at most 3 toasts on screen.
  while (region.children.length > 3) region.firstElementChild.remove();
  start();
  return dismiss;
}
