// Pointer-event drag and drop for cards. Works with mouse, pen and touch.
// - Mouse/pen: drag after moving 5px.
// - Touch: drag immediately from the grip handle, or long-press (300ms) anywhere on the card.
//   Before the long-press fires, normal scrolling is untouched.

const MOVE_THRESHOLD = 5;
const LONG_PRESS_MS = 300;
const EDGE = 56; // px from edge where auto-scroll kicks in

export function initDragAndDrop(board, { onDrop, onStart, onCancel }) {
  let s = null; // active session

  const reset = () => {
    if (!s) return;
    clearTimeout(s.timer);
    cancelAnimationFrame(s.raf);
    s.ghost?.remove();
    s.placeholder?.remove();
    s.card.classList.remove('is-drag-source', 'is-pressing');
    document.documentElement.classList.remove('is-dragging');
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onCancelEvt);
    window.removeEventListener('keydown', onKey, true);
    s = null;
  };

  board.addEventListener('pointerdown', (e) => {
    if (s || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const card = e.target.closest('.card');
    if (!card || !board.contains(card)) return;
    if (e.target.closest('.card-menu-btn')) return;
    const fromHandle = !!e.target.closest('.card-handle');

    s = {
      card, id: card.dataset.cardId, pointerId: e.pointerId, type: e.pointerType,
      startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, started: false,
    };
    if (e.pointerType === 'touch' && !fromHandle) {
      card.classList.add('is-pressing');
      s.timer = setTimeout(() => s && begin(), LONG_PRESS_MS);
    } else if (e.pointerType === 'touch' && fromHandle) {
      begin();
    }
    if (e.pointerType === 'mouse') e.preventDefault(); // avoid text selection
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onCancelEvt);
  });

  // Block page scroll while a touch drag is active (must be non-passive).
  document.addEventListener('touchmove', (e) => { if (s?.started) e.preventDefault(); }, { passive: false });
  board.addEventListener('contextmenu', (e) => { if (s) e.preventDefault(); });

  function begin() {
    if (!s || s.started) return;
    const { card } = s;
    const r = card.getBoundingClientRect();
    s.started = true;
    s.offX = s.x - r.left;
    s.offY = s.y - r.top;
    card.classList.remove('is-pressing');

    const ghost = card.cloneNode(true);
    ghost.classList.add('card-ghost');
    ghost.removeAttribute('id');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
    ghost.style.width = `${r.width}px`;
    ghost.style.height = `${r.height}px`;
    document.body.appendChild(ghost);
    s.ghost = ghost;

    const ph = document.createElement('li');
    ph.className = 'card-placeholder';
    ph.setAttribute('aria-hidden', 'true');
    ph.style.height = `${r.height}px`;
    card.after(ph);
    s.placeholder = ph;
    card.classList.add('is-drag-source');
    document.documentElement.classList.add('is-dragging');
    window.addEventListener('keydown', onKey, true);
    onStart?.(s.id);
    position();
    s.raf = requestAnimationFrame(autoScroll);
  }

  function onMove(e) {
    if (!s || e.pointerId !== s.pointerId) return;
    s.x = e.clientX; s.y = e.clientY;
    const dist = Math.hypot(s.x - s.startX, s.y - s.startY);
    if (!s.started) {
      if (s.type === 'touch') {
        if (dist > 8) reset(); // user is scrolling, not long-pressing
        return;
      }
      if (dist < MOVE_THRESHOLD) return;
      begin();
    }
    e.preventDefault();
    position();
  }

  function position() {
    const { ghost, x, y } = s;
    ghost.style.transform = `translate3d(${x - s.offX}px, ${y - s.offY}px, 0) rotate(2deg)`;
    const hit = document.elementFromPoint(x, y);
    const column = hit?.closest('.column[data-col-id]') || nearestColumn(x);
    if (!column) return;
    const list = column.querySelector('.card-list');
    const cards = [...list.querySelectorAll('.card:not(.is-drag-source)')];
    let before = null;
    for (const c of cards) {
      const r = c.getBoundingClientRect();
      if (y < r.top + r.height / 2) { before = c; break; }
    }
    if (before) { if (s.placeholder.nextElementSibling !== before) list.insertBefore(s.placeholder, before); }
    else if (list.lastElementChild !== s.placeholder) list.appendChild(s.placeholder);
    board.querySelectorAll('.column.is-drop-target').forEach((c) => c !== column && c.classList.remove('is-drop-target'));
    column.classList.add('is-drop-target');
  }

  function nearestColumn(x) {
    let best = null; let bestD = Infinity;
    board.querySelectorAll('.column[data-col-id]').forEach((c) => {
      const r = c.getBoundingClientRect();
      const d = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      if (d < bestD) { bestD = d; best = c; }
    });
    return best;
  }

  function autoScroll() {
    if (!s?.started) return;
    const br = board.getBoundingClientRect();
    let dx = 0;
    if (s.x < br.left + EDGE) dx = -speed(br.left + EDGE - s.x);
    else if (s.x > br.right - EDGE) dx = speed(s.x - (br.right - EDGE));
    if (dx) board.scrollLeft += dx;

    const list = s.placeholder?.closest('.card-list');
    if (list) {
      const lr = list.getBoundingClientRect();
      let dy = 0;
      if (s.y < lr.top + EDGE && s.y > lr.top - EDGE) dy = -speed(lr.top + EDGE - s.y);
      else if (s.y > lr.bottom - EDGE && s.y < lr.bottom + EDGE) dy = speed(s.y - (lr.bottom - EDGE));
      if (dy) list.scrollTop += dy;
    }
    if (dx) position();
    s.raf = requestAnimationFrame(autoScroll);
  }
  const speed = (d) => Math.min(18, Math.max(2, d / 3));

  function onUp(e) {
    if (!s || e.pointerId !== s.pointerId) return;
    if (!s.started) { reset(); return; }
    const column = s.placeholder.closest('.column');
    let next = s.placeholder.nextElementSibling;
    while (next && (!next.classList.contains('card') || next === s.card)) next = next.nextElementSibling;
    const id = s.id;
    // Swallow the click that follows a drag so the card doesn't open.
    const swallow = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
    window.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener('click', swallow, true), 50);
    board.querySelectorAll('.is-drop-target').forEach((c) => c.classList.remove('is-drop-target'));
    reset();
    if (column) onDrop(id, column.dataset.colId, next ? next.dataset.cardId : null);
  }

  function onCancelEvt(e) {
    if (!s || e.pointerId !== s.pointerId) return;
    const wasStarted = s.started;
    board.querySelectorAll('.is-drop-target').forEach((c) => c.classList.remove('is-drop-target'));
    reset();
    if (wasStarted) onCancel?.();
  }

  function onKey(e) {
    if (e.key === 'Escape' && s?.started) {
      e.preventDefault(); e.stopPropagation();
      board.querySelectorAll('.is-drop-target').forEach((c) => c.classList.remove('is-drop-target'));
      reset();
      onCancel?.();
    }
  }
}
