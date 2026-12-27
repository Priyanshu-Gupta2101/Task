// Cart store (localStorage) + slide-in drawer UI.
import { resolveSku, FREE_SHIPPING_THRESHOLD, MAX_QTY } from './data.js';
import { money, esc, reducedMotion } from './utils.js';

const KEY = 'velmora:cart:v1';
const listeners = new Set();
let items = load();

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(raw)) return raw.filter((i) => i && typeof i.sku === 'string' && resolveSku(i.sku) && i.qty > 0);
  } catch { /* ignore corrupt storage */ }
  return [];
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* ignore */ }
  listeners.forEach((fn) => fn());
}
const maxFor = (sku) => Math.max(1, Math.min(MAX_QTY, resolveSku(sku)?.stock ?? MAX_QTY));

export const cart = {
  get items() { return items; },
  count: () => items.reduce((n, i) => n + i.qty, 0),
  subtotal: () => items.reduce((n, i) => n + (resolveSku(i.sku)?.price || 0) * i.qty, 0),
  /** Returns the quantity actually added (may be clamped by stock / max). */
  add(sku, qty = 1) {
    const line = items.find((i) => i.sku === sku);
    const max = maxFor(sku);
    const before = line ? line.qty : 0;
    const after = Math.min(max, before + qty);
    if (line) line.qty = after; else items.push({ sku, qty: after });
    persist();
    return after - before;
  },
  setQty(sku, qty) {
    const line = items.find((i) => i.sku === sku);
    if (!line) return;
    line.qty = Math.max(1, Math.min(maxFor(sku), qty));
    persist();
  },
  remove(sku) {
    const idx = items.findIndex((i) => i.sku === sku);
    if (idx === -1) return null;
    const [line] = items.splice(idx, 1);
    persist();
    return { line, idx };
  },
  restore({ line, idx }) {
    items.splice(Math.min(idx, items.length), 0, line);
    persist();
  },
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

// Keep tabs in sync.
window.addEventListener('storage', (e) => { if (e.key === KEY) { items = load(); listeners.forEach((fn) => fn()); } });

/* ---------------- Drawer ---------------- */
export function initCartDrawer() {
  const dialog = document.getElementById('cart');
  const list = document.getElementById('cart-items');
  const empty = document.getElementById('cart-empty');
  const foot = document.getElementById('cart-foot');
  const shipText = document.getElementById('ship-text');
  const shipBar = document.getElementById('ship-bar');
  const pending = new Map(); // sku -> { removed, timer }
  let lastTrigger = null;

  function render() {
    const count = cart.count();
    document.getElementById('cart-count').textContent = count;
    document.getElementById('cart-count').dataset.empty = String(count === 0);
    document.getElementById('cart-count-sr').textContent = `, ${count} item${count === 1 ? '' : 's'}`;
    document.getElementById('cart-title-count').textContent = count ? `(${count})` : '';

    const sub = cart.subtotal();
    const left = Math.max(0, FREE_SHIPPING_THRESHOLD - sub);
    shipText.innerHTML = left === 0
      ? '<strong>You’ve unlocked free express shipping.</strong>'
      : `You’re <strong>${money(left)}</strong> away from free express shipping.`;
    shipBar.style.setProperty('--p', Math.min(1, sub / FREE_SHIPPING_THRESHOLD));
    shipBar.setAttribute('aria-valuenow', String(Math.min(sub, FREE_SHIPPING_THRESHOLD)));
    shipBar.classList.toggle('is-done', left === 0);

    document.getElementById('subtotal').textContent = money(sub);
    document.getElementById('shipping').textContent = sub === 0 ? '—' : left === 0 ? 'Free' : money(9);

    const hasContent = items.length > 0 || pending.size > 0;
    empty.hidden = hasContent;
    foot.hidden = items.length === 0;
    document.getElementById('ship-progress').hidden = !hasContent;

    // Rebuild the list, keeping "removed — undo" rows in place.
    const focusedSku = document.activeElement?.closest?.('.cart-item')?.dataset.sku;
    const focusedAction = document.activeElement?.dataset?.act;
    const rows = items.map((i) => ({ type: 'item', ...i }));
    pending.forEach((p, sku) => rows.splice(Math.min(p.removed.idx, rows.length), 0, { type: 'removed', sku, line: p.removed.line }));
    list.innerHTML = rows.map((r) => r.type === 'removed' ? removedRow(r) : itemRow(r)).join('');
    if (focusedSku) {
      const row = list.querySelector(`[data-sku="${CSS.escape(focusedSku)}"]`);
      (row?.querySelector(`[data-act="${focusedAction}"]`) || row?.querySelector('button'))?.focus();
    }
  }

  function itemRow({ sku, qty }) {
    const p = resolveSku(sku);
    const max = maxFor(sku);
    return `<li class="cart-item" data-sku="${esc(sku)}">
      <div class="cart-thumb">${p.image('')}</div>
      <div class="cart-info">
        <p class="cart-name">${esc(p.name)}</p>
        <p class="muted cart-variant">${esc(p.variant)}</p>
        <div class="cart-row">
          <div class="qty qty-sm" role="group" aria-label="Quantity for ${esc(p.name)}, ${esc(p.variant)}">
            <button type="button" class="qty-btn" data-act="dec" aria-label="Decrease quantity" ${qty <= 1 ? 'disabled' : ''}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 12h12"/></svg></button>
            <output aria-live="polite">${qty}</output>
            <button type="button" class="qty-btn" data-act="inc" aria-label="Increase quantity" ${qty >= max ? 'disabled' : ''}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg></button>
          </div>
          <button type="button" class="link-btn" data-act="remove">Remove<span class="sr-only"> ${esc(p.name)}</span></button>
        </div>
      </div>
      <p class="cart-price">${money(p.price * qty)}</p>
    </li>`;
  }

  function removedRow({ sku, line }) {
    const p = resolveSku(line.sku);
    return `<li class="cart-item is-removed" data-sku="${esc(sku)}">
      <p>Removed <strong>${esc(p.name)}</strong> <span class="muted">(${esc(p.variant)})</span></p>
      <button type="button" class="link-btn" data-act="undo">Undo</button>
    </li>`;
  }

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const sku = btn.closest('.cart-item').dataset.sku;
    const line = items.find((i) => i.sku === sku);
    switch (btn.dataset.act) {
      case 'inc': cart.setQty(sku, line.qty + 1); break;
      case 'dec': cart.setQty(sku, line.qty - 1); break;
      case 'remove': {
        const removed = cart.remove(sku);
        const timer = setTimeout(() => { pending.delete(sku); render(); }, 6000);
        pending.set(sku, { removed, timer });
        render();
        list.querySelector(`[data-sku="${CSS.escape(sku)}"] [data-act="undo"]`)?.focus();
        break;
      }
      case 'undo': {
        const p = pending.get(sku);
        clearTimeout(p.timer);
        pending.delete(sku);
        cart.restore(p.removed);
        list.querySelector(`[data-sku="${CSS.escape(sku)}"] [data-act="remove"]`)?.focus();
        break;
      }
      default:
    }
  });

  cart.subscribe(render);
  render();

  function open(trigger) {
    lastTrigger = trigger || document.activeElement;
    if (dialog.open) return;
    dialog.classList.remove('is-closing');
    dialog.showModal();
    document.documentElement.classList.add('no-scroll');
  }
  function close() {
    if (!dialog.open || dialog.classList.contains('is-closing')) return;
    const finish = () => {
      dialog.classList.remove('is-closing');
      dialog.close();
    };
    if (reducedMotion()) { finish(); return; }
    dialog.classList.add('is-closing');
    setTimeout(finish, 260);
  }
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('no-scroll');
    pending.forEach((p) => clearTimeout(p.timer));
    pending.clear();
    render();
    if (lastTrigger?.isConnected) lastTrigger.focus();
  });
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('[data-close]')) close();
  });
  document.getElementById('cart-open').addEventListener('click', (e) => open(e.currentTarget));
  document.getElementById('checkout').addEventListener('click', (e) => {
    e.currentTarget.textContent = 'Demo store — checkout disabled';
    e.currentTarget.disabled = true;
    setTimeout(() => { const b = document.getElementById('checkout'); b.textContent = 'Checkout'; b.disabled = false; }, 2500);
  });

  return { open, close };
}
