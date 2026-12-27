import { LABELS, MEMBERS, PRIORITIES } from './seed.js';
import * as store from './store.js';
import { initDragAndDrop } from './dnd.js';
import { announce, openMenu, closeMenu, toast, wireDialog } from './ui.js';
import { esc, daysUntil, formatDue } from './utils.js';

/* ---------- State ---------- */
let state = store.loadState();
const filters = { query: '', labels: new Set(), priority: 'all' };

const $ = (sel, root = document) => root.querySelector(sel);
const board = $('#board');
const labelById = Object.fromEntries(LABELS.map((l) => [l.id, l]));
const memberById = Object.fromEntries(MEMBERS.map((m) => [m.id, m]));
const COLUMN_HUES = [220, 38, 265, 150, 330, 190, 12];

function commit(mutate, focus) {
  mutate(state);
  store.saveState(state);
  render(focus);
}

/* ---------- Icons ---------- */
const ICON = {
  dots: '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></svg>',
  plus: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  grip: '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="9" cy="6" r="1.3"/><circle cx="15" cy="6" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="18" r="1.3"/><circle cx="15" cy="18" r="1.3"/></svg>',
  cal: '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  edit: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/></svg>',
  trash: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  left: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
  right: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
  up: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>',
  down: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  move: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  limit: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 6h16M4 12h10M4 18h6"/></svg>',
  prio: {
    urgent: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 4v10M12 19v.5"/></svg>',
    high: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 14l6-6 6 6M6 19l6-6 6 6"/></svg>',
    medium: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 10h12M6 15h12"/></svg>',
    low: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 10l6 6 6-6"/></svg>',
  },
};

/* ---------- Filtering ---------- */
const isFiltering = () => filters.query || filters.labels.size || filters.priority !== 'all';

function matches(card) {
  if (filters.priority !== 'all' && card.priority !== filters.priority) return false;
  if (filters.labels.size && !card.labels.some((l) => filters.labels.has(l))) return false;
  if (filters.query) {
    const q = filters.query.toLowerCase();
    const hay = [card.title, card.description, memberById[card.assignee]?.name,
      ...card.labels.map((l) => labelById[l]?.name)].join(' ').toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

/* ---------- Rendering ---------- */
function cardHTML(card) {
  const labels = card.labels.filter((l) => labelById[l]).map((l) =>
    `<li class="tag" style="--h:${labelById[l].hue}">${esc(labelById[l].name)}</li>`).join('');
  const prio = PRIORITIES[card.priority] || PRIORITIES.medium;
  let due = '';
  if (card.due) {
    const d = daysUntil(card.due);
    const f = formatDue(card.due);
    const cls = d < 0 ? 'is-overdue' : d <= 2 ? 'is-soon' : '';
    const rel = d < 0 ? `overdue by ${-d} day${d === -1 ? '' : 's'}` : d === 0 ? 'due today' : d === 1 ? 'due tomorrow' : `due in ${d} days`;
    const text = d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : f.short;
    due = `<span class="due ${cls}" title="${esc(f.long)} (${rel})">${ICON.cal}<time datetime="${card.due}"><span class="sr-only">Due </span>${esc(text)}</time>${d < 0 ? '<span class="sr-only"> (overdue)</span>' : ''}</span>`;
  }
  const m = memberById[card.assignee];
  const avatar = m ? `<span class="avatar" style="--h:${m.hue}" title="Assigned to ${esc(m.name)}"><span aria-hidden="true">${esc(m.initials)}</span><span class="sr-only">Assigned to ${esc(m.name)}</span></span>` : '';
  return `<li class="card" data-card-id="${card.id}" data-priority="${card.priority}">
    <span class="card-handle" aria-hidden="true" title="Drag to move">${ICON.grip}</span>
    ${labels ? `<ul class="tags" aria-label="Labels">${labels}</ul>` : ''}
    <h3 class="card-title"><button type="button" class="card-open" data-action="edit-card" aria-describedby="meta-${card.id}">${esc(card.title)}</button></h3>
    ${card.description ? `<p class="card-desc">${esc(card.description)}</p>` : ''}
    <div class="card-meta" id="meta-${card.id}">
      <span class="prio prio-${card.priority}">${ICON.prio[card.priority] || ''}<span><span class="sr-only">Priority: </span>${prio.name}</span></span>
      ${due}
      <span class="meta-spacer"></span>
      ${avatar}
    </div>
    <button type="button" class="icon-btn card-menu-btn" data-action="card-menu" aria-haspopup="menu" aria-expanded="false" aria-label="Actions for “${esc(card.title)}”">${ICON.dots}</button>
  </li>`;
}

function columnHTML(col, index) {
  const all = col.cardIds.map((id) => state.cards[id]).filter(Boolean);
  const visible = all.filter(matches);
  const count = all.length;
  const over = col.limit > 0 && count > col.limit;
  const atLimit = col.limit > 0 && count === col.limit;
  const wipLabel = col.limit > 0 ? `${count} of ${col.limit} card limit${over ? ', over limit' : ''}` : `${count} card${count === 1 ? '' : 's'}`;
  const titleId = `col-title-${col.id}`;
  const empty = visible.length === 0
    ? `<p class="col-empty">${isFiltering() && count ? 'No cards match the filters' : 'Drop cards here'}</p>` : '';
  return `<section class="column${over ? ' is-over' : ''}" data-col-id="${col.id}" aria-labelledby="${titleId}" style="--h:${COLUMN_HUES[index % COLUMN_HUES.length]}">
    <header class="column-head">
      <span class="col-dot" aria-hidden="true"></span>
      <h2 class="column-title" id="${titleId}">${esc(col.title)}</h2>
      <span class="wip${over ? ' is-over' : atLimit ? ' is-full' : ''}" title="${esc(wipLabel)}"><span aria-hidden="true">${count}${col.limit > 0 ? `<span class="wip-limit">/${col.limit}</span>` : ''}</span><span class="sr-only">${esc(wipLabel)}</span></span>
      <span class="meta-spacer"></span>
      <button type="button" class="icon-btn" data-action="add-card" aria-label="Add card to ${esc(col.title)}">${ICON.plus}</button>
      <button type="button" class="icon-btn" data-action="column-menu" aria-haspopup="menu" aria-expanded="false" aria-label="Column actions for ${esc(col.title)}">${ICON.dots}</button>
    </header>
    ${over ? `<p class="wip-warning" role="note">Over WIP limit by ${count - col.limit}</p>` : ''}
    <ol class="card-list" aria-labelledby="${titleId}">${visible.map(cardHTML).join('')}</ol>
    ${empty}
    <button type="button" class="add-card-btn" data-action="add-card">${ICON.plus}<span>Add card</span></button>
  </section>`;
}

function captureFocus() {
  const a = document.activeElement;
  if (!a || !board.contains(a)) return null;
  const card = a.closest('.card');
  if (card) return { cardId: card.dataset.cardId, action: a.dataset.action };
  const col = a.closest('.column');
  if (col) return { colId: col.dataset.colId, action: a.dataset.action };
  if (a.dataset.action) return { action: a.dataset.action };
  return null;
}

function restoreFocus(f) {
  if (!f) return;
  let el = null;
  if (f.cardId) {
    const card = board.querySelector(`.card[data-card-id="${f.cardId}"]`);
    el = card?.querySelector(f.action ? `[data-action="${f.action}"]` : '.card-open') || card?.querySelector('.card-open');
  } else if (f.colId) {
    const col = board.querySelector(`.column[data-col-id="${f.colId}"]`);
    el = col?.querySelector(`[data-action="${f.action}"]`) || col?.querySelector('.add-card-btn');
  } else if (f.action) {
    el = board.querySelector(`[data-action="${f.action}"]`);
  }
  el?.focus({ preventScroll: false });
}

function render(focus) {
  const prevFocus = focus === undefined ? captureFocus() : focus;
  const scroll = { left: board.scrollLeft, lists: {} };
  board.querySelectorAll('.column[data-col-id]').forEach((c) => { scroll.lists[c.dataset.colId] = c.querySelector('.card-list').scrollTop; });

  board.innerHTML = state.columns.map(columnHTML).join('') + `
    <section class="column column-add" aria-label="Add column">
      <button type="button" class="add-column-btn" data-action="add-column">${ICON.plus}<span>Add column</span></button>
    </section>`;

  board.scrollLeft = scroll.left;
  board.querySelectorAll('.column[data-col-id]').forEach((c) => {
    const l = c.querySelector('.card-list');
    if (l && scroll.lists[c.dataset.colId]) l.scrollTop = scroll.lists[c.dataset.colId];
  });
  renderFilterSummary();
  restoreFocus(prevFocus);
}

function renderFilterSummary() {
  const total = Object.keys(state.cards).length;
  const shown = state.columns.reduce((n, c) => n + c.cardIds.filter((id) => state.cards[id] && matches(state.cards[id])).length, 0);
  $('#filter-summary').textContent = isFiltering() ? `Showing ${shown} of ${total} cards` : '';
  $('#clear-filters').hidden = !isFiltering();
}

function renderLabelFilters() {
  $('#label-filters').innerHTML = LABELS.map((l) =>
    `<button type="button" class="chip" style="--h:${l.hue}" data-label="${l.id}" aria-pressed="${filters.labels.has(l.id)}">${esc(l.name)}</button>`).join('');
}

/* ---------- Card dialog ---------- */
const cardDialog = $('#card-dialog');
const cardForm = $('#card-form');
let editing = null; // { id } or { columnId }
let dialogReturnFocus = null;

$('#f-assignee').innerHTML = '<option value="">Unassigned</option>' +
  MEMBERS.map((m) => `<option value="${m.id}">${esc(m.name)} (${m.initials})</option>`).join('');
$('#f-labels').innerHTML = LABELS.map((l) => `
  <label class="label-option" style="--h:${l.hue}">
    <input type="checkbox" name="labels" value="${l.id}"><span>${esc(l.name)}</span>
  </label>`).join('');

function openCardDialog({ id, columnId } = {}) {
  if (!state.columns.length) {
    toast('Add a column first, then create cards in it.');
    return;
  }
  closeMenu({ restoreFocus: false });
  dialogReturnFocus = document.activeElement;
  editing = id ? { id } : { columnId: columnId || state.columns[0].id };
  const card = id ? state.cards[id] : null;
  $('#card-dialog-title').textContent = card ? 'Edit card' : 'New card';
  $('#f-column').innerHTML = state.columns.map((c) => `<option value="${c.id}">${esc(c.title)}</option>`).join('');
  cardForm.title.value = card?.title || '';
  cardForm.description.value = card?.description || '';
  cardForm.column.value = card ? store.findColumnOf(state, id).id : editing.columnId;
  cardForm.priority.value = card?.priority || 'medium';
  cardForm.due.value = card?.due || '';
  cardForm.assignee.value = card?.assignee || '';
  cardForm.querySelectorAll('input[name="labels"]').forEach((cb) => { cb.checked = !!card?.labels.includes(cb.value); });
  $('#card-delete').hidden = !card;
  setFieldError(cardForm.title, $('#f-title-err'), false);
  cardDialog.returnValue = '';
  cardDialog.showModal();
  cardForm.title.focus();
}

function setFieldError(input, msg, show) {
  msg.hidden = !show;
  input.setAttribute('aria-invalid', String(show));
}

cardForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = cardForm.title.value.trim();
  if (!title) {
    setFieldError(cardForm.title, $('#f-title-err'), true);
    cardForm.title.focus();
    return;
  }
  const data = {
    title,
    description: cardForm.description.value.trim(),
    priority: cardForm.priority.value,
    due: cardForm.due.value,
    assignee: cardForm.assignee.value,
    labels: [...cardForm.querySelectorAll('input[name="labels"]:checked')].map((cb) => cb.value),
  };
  const columnId = cardForm.column.value;
  let id;
  commit((s) => {
    if (editing.id) {
      id = editing.id;
      store.updateCard(s, id, data);
      if (store.findColumnOf(s, id).id !== columnId) store.moveCard(s, id, columnId, null);
    } else {
      id = store.addCard(s, columnId, data);
    }
  }, null);
  const wasNew = !editing.id;
  cardDialog.close('saved');
  const colTitle = state.columns.find((c) => c.id === columnId)?.title;
  if (wasNew) {
    if (!matches(state.cards[id])) toast(`Card added to ${colTitle}. It’s hidden by the current filters.`);
    else announce(`Card “${title}” added to ${colTitle}.`);
  } else announce('Card saved.');
  focusCard(id) || dialogReturnFocus?.focus();
});

cardForm.title.addEventListener('input', () => {
  if (cardForm.title.value.trim()) setFieldError(cardForm.title, $('#f-title-err'), false);
});

$('#card-delete').addEventListener('click', () => {
  const id = editing?.id;
  cardDialog.close('deleted');
  if (id) removeCard(id);
});

cardDialog.addEventListener('close', () => {
  if (cardDialog.returnValue === 'cancel' || cardDialog.returnValue === '') {
    if (dialogReturnFocus?.isConnected) dialogReturnFocus.focus();
  }
});

/* ---------- Column dialog ---------- */
const colDialog = $('#column-dialog');
const colForm = $('#column-form');
let editingCol = null;
let colReturnFocus = null;

function openColumnDialog(colId) {
  colReturnFocus = document.activeElement;
  editingCol = colId || null;
  const col = state.columns.find((c) => c.id === colId);
  $('#column-dialog-title').textContent = col ? 'Edit column' : 'Add column';
  colForm.title.value = col?.title || '';
  colForm.limit.value = col?.limit || '';
  setFieldError(colForm.title, $('#c-title-err'), false);
  colDialog.returnValue = '';
  colDialog.showModal();
  colForm.title.focus();
  colForm.title.select();
}

colForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = colForm.title.value.trim();
  if (!title) { setFieldError(colForm.title, $('#c-title-err'), true); colForm.title.focus(); return; }
  const limit = Math.max(0, Math.min(99, parseInt(colForm.limit.value, 10) || 0));
  let id = editingCol;
  commit((s) => {
    if (editingCol) store.updateColumn(s, editingCol, { title, limit });
    else id = store.addColumn(s, title, limit);
  }, null);
  colDialog.close('saved');
  const colEl = board.querySelector(`.column[data-col-id="${id}"]`);
  if (!editingCol) colEl?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
  colEl?.querySelector(editingCol ? '[data-action="column-menu"]' : '.add-card-btn')?.focus();
  announce(editingCol ? `Column “${title}” updated.` : `Column “${title}” added.`);
});
colDialog.addEventListener('close', () => {
  if (colDialog.returnValue !== 'saved' && colReturnFocus?.isConnected) colReturnFocus.focus();
});

[cardDialog, colDialog, $('#help-dialog')].forEach(wireDialog);

/* ---------- Actions ---------- */
function focusCard(id, action) {
  const btn = board.querySelector(`.card[data-card-id="${id}"] ${action ? `[data-action="${action}"]` : '.card-open'}`);
  if (btn) { btn.focus(); btn.closest('.card').scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  return !!btn;
}

function removeCard(id) {
  const card = state.cards[id];
  if (!card) return;
  const before = store.snapshot(state);
  // Pick a neighbour to receive focus after removal.
  const el = board.querySelector(`.card[data-card-id="${id}"]`);
  const neighbour = el?.nextElementSibling || el?.previousElementSibling;
  const colId = el?.closest('.column')?.dataset.colId;
  commit((s) => store.deleteCard(s, id), null);
  if (neighbour?.dataset.cardId) focusCard(neighbour.dataset.cardId);
  else board.querySelector(`.column[data-col-id="${colId}"] .add-card-btn`)?.focus();
  toast(`Deleted “${card.title}”`, {
    actionLabel: 'Undo',
    onAction: () => {
      state = before;
      store.saveState(state);
      render(null);
      focusCard(id);
      announce('Card restored.');
    },
  });
}

function removeColumn(colId) {
  const col = state.columns.find((c) => c.id === colId);
  if (!col) return;
  const before = store.snapshot(state);
  const n = col.cardIds.length;
  const idx = state.columns.indexOf(col);
  commit((s) => store.deleteColumn(s, colId), null);
  const next = board.querySelectorAll('.column')[Math.min(idx, state.columns.length)];
  next?.querySelector('[data-action="column-menu"], .add-column-btn')?.focus();
  toast(`Deleted column “${col.title}”${n ? ` and ${n} card${n === 1 ? '' : 's'}` : ''}`, {
    actionLabel: 'Undo',
    onAction: () => {
      state = before;
      store.saveState(state);
      render(null);
      board.querySelector(`.column[data-col-id="${colId}"] [data-action="column-menu"]`)?.focus();
      announce('Column restored.');
    },
  });
}

function visibleIds(colId) {
  return [...board.querySelectorAll(`.column[data-col-id="${colId}"] .card`)].map((c) => c.dataset.cardId);
}

/** Keyboard / menu move. dir: 'left' | 'right' | 'up' | 'down' */
function moveByKeyboard(id, dir) {
  const col = store.findColumnOf(state, id);
  if (!col) return;
  const ci = state.columns.indexOf(col);
  if (dir === 'left' || dir === 'right') {
    const target = state.columns[ci + (dir === 'left' ? -1 : 1)];
    if (!target) { announce(`Already in the ${dir === 'left' ? 'first' : 'last'} column.`); return; }
    commit((s) => store.moveCard(s, id, target.id, null), { cardId: id });
    const pos = target.cardIds.indexOf(id) + 1;
    announce(`Moved to ${target.title}, position ${pos} of ${target.cardIds.length}.`);
    return;
  }
  const ids = visibleIds(col.id);
  const i = ids.indexOf(id);
  if (dir === 'up') {
    if (i <= 0) { announce('Already at the top.'); return; }
    commit((s) => store.moveCard(s, id, col.id, ids[i - 1]), { cardId: id });
  } else {
    if (i === -1 || i >= ids.length - 1) { announce('Already at the bottom.'); return; }
    commit((s) => store.moveCard(s, id, col.id, ids[i + 2] || null), { cardId: id });
  }
  announce(`Moved ${dir} to position ${col.cardIds.indexOf(id) + 1} of ${col.cardIds.length} in ${col.title}.`);
}

function cardMenu(anchor, id) {
  const col = store.findColumnOf(state, id);
  const ci = state.columns.indexOf(col);
  const ids = visibleIds(col.id);
  const i = ids.indexOf(id);
  const others = state.columns.filter((c) => c !== col);
  openMenu(anchor, [
    { label: 'Edit card', icon: ICON.edit, hint: 'Enter', keepsFocus: true, onSelect: () => openCardDialog({ id }) },
    { separator: true },
    { label: 'Move up', icon: ICON.up, hint: 'Alt ↑', disabled: i <= 0, onSelect: () => moveByKeyboard(id, 'up') },
    { label: 'Move down', icon: ICON.down, hint: 'Alt ↓', disabled: i >= ids.length - 1, onSelect: () => moveByKeyboard(id, 'down') },
    { label: 'Move to previous column', icon: ICON.left, hint: 'Alt ←', disabled: ci === 0, onSelect: () => moveByKeyboard(id, 'left') },
    { label: 'Move to next column', icon: ICON.right, hint: 'Alt →', disabled: ci === state.columns.length - 1, onSelect: () => moveByKeyboard(id, 'right') },
    ...(others.length ? [{ separator: true }] : []),
    ...others.map((c) => ({
      label: `Move to ${c.title}`, icon: ICON.move, keepsFocus: true,
      onSelect: () => {
        commit((s) => store.moveCard(s, id, c.id, null), null);
        focusCard(id);
        announce(`Moved to ${c.title}.`);
      },
    })),
    { separator: true },
    { label: 'Delete card', icon: ICON.trash, danger: true, hint: 'Del', keepsFocus: true, onSelect: () => removeCard(id) },
  ], { label: 'Card actions' });
}

function columnMenu(anchor, colId) {
  const i = state.columns.findIndex((c) => c.id === colId);
  openMenu(anchor, [
    { label: 'Rename / set WIP limit', icon: ICON.edit, keepsFocus: true, onSelect: () => openColumnDialog(colId) },
    { label: 'Add card', icon: ICON.plus, keepsFocus: true, onSelect: () => openCardDialog({ columnId: colId }) },
    { separator: true },
    { label: 'Move column left', icon: ICON.left, disabled: i === 0, keepsFocus: true, onSelect: () => { commit((s) => store.moveColumn(s, colId, -1), { colId, action: 'column-menu' }); announce('Column moved left.'); } },
    { label: 'Move column right', icon: ICON.right, disabled: i === state.columns.length - 1, keepsFocus: true, onSelect: () => { commit((s) => store.moveColumn(s, colId, 1), { colId, action: 'column-menu' }); announce('Column moved right.'); } },
    { separator: true },
    { label: 'Delete column', icon: ICON.trash, danger: true, keepsFocus: true, onSelect: () => removeColumn(colId) },
  ], { label: 'Column actions' });
}

board.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const card = btn.closest('.card');
  const col = btn.closest('.column');
  switch (btn.dataset.action) {
    case 'edit-card': openCardDialog({ id: card.dataset.cardId }); break;
    case 'card-menu': cardMenu(btn, card.dataset.cardId); break;
    case 'add-card': openCardDialog({ columnId: col.dataset.colId }); break;
    case 'column-menu': columnMenu(btn, col.dataset.colId); break;
    case 'add-column': openColumnDialog(); break;
    default:
  }
});

/* Keyboard navigation + shortcuts on focused cards */
board.addEventListener('keydown', (e) => {
  const btn = e.target.closest('.card-open');
  if (!btn) return;
  const card = btn.closest('.card');
  const id = card.dataset.cardId;
  const arrows = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
  const dir = arrows[e.key];
  if (dir && e.altKey) { e.preventDefault(); moveByKeyboard(id, dir); return; }
  if (dir && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
    e.preventDefault();
    if (dir === 'up' || dir === 'down') {
      const sib = dir === 'up' ? card.previousElementSibling : card.nextElementSibling;
      sib?.querySelector('.card-open')?.focus();
    } else {
      const cols = [...board.querySelectorAll('.column:not(.column-add)')];
      const ci = cols.indexOf(card.closest('.column'));
      const myIndex = [...card.parentElement.children].indexOf(card);
      for (let j = ci + (dir === 'left' ? -1 : 1); j >= 0 && j < cols.length; j += dir === 'left' ? -1 : 1) {
        const cards = cols[j].querySelectorAll('.card');
        if (cards.length) { cards[Math.min(myIndex, cards.length - 1)].querySelector('.card-open').focus(); cards[0].closest('.column').scrollIntoView({ inline: 'nearest', block: 'nearest' }); break; }
      }
    }
    return;
  }
  if (e.key === 'Delete' || (e.key === 'Backspace' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); removeCard(id); return; }
  if ((e.key === 'm' || e.key === 'M') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); cardMenu(card.querySelector('.card-menu-btn'), id); }
});

/* Drag and drop */
initDragAndDrop(board, {
  onStart: (id) => { closeMenu({ restoreFocus: false }); announce(`Picked up “${state.cards[id]?.title}”.`); },
  onDrop: (id, colId, beforeId) => {
    commit((s) => store.moveCard(s, id, colId, beforeId), null);
    const to = state.columns.find((c) => c.id === colId);
    const el = board.querySelector(`.card[data-card-id="${id}"]`);
    if (el) {
      el.classList.add('is-dropped');
      el.addEventListener('animationend', () => el.classList.remove('is-dropped'), { once: true });
    }
    announce(`Dropped in ${to.title}, position ${to.cardIds.indexOf(id) + 1} of ${to.cardIds.length}.`);
  },
  onCancel: () => announce('Move cancelled.'),
});

/* ---------- Toolbar ---------- */
const search = $('#search');
let searchTimer;
search.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => { filters.query = search.value.trim(); render(); }, 120);
});
$('#label-filters').addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  const id = chip.dataset.label;
  if (filters.labels.has(id)) filters.labels.delete(id); else filters.labels.add(id);
  chip.setAttribute('aria-pressed', String(filters.labels.has(id)));
  render();
});
$('#priority-filter').addEventListener('change', (e) => { filters.priority = e.target.value; render(); });
$('#clear-filters').addEventListener('click', () => {
  filters.query = ''; filters.labels.clear(); filters.priority = 'all';
  search.value = ''; $('#priority-filter').value = 'all';
  renderLabelFilters();
  render();
  search.focus();
});

$('#new-card-btn').addEventListener('click', () => openCardDialog());
$('#help-btn').addEventListener('click', () => $('#help-dialog').showModal());
$('#reset-btn').addEventListener('click', () => {
  const before = store.snapshot(state);
  state = store.resetState();
  store.saveState(state);
  render(null);
  toast('Demo board restored', {
    actionLabel: 'Undo',
    onAction: () => { state = before; store.saveState(state); render(null); },
  });
});

/* ---------- Theme ---------- */
const THEME_KEY = 'flowboard:theme';
const themeBtn = $('#theme-btn');
const mql = matchMedia('(prefers-color-scheme: dark)');
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  themeBtn.setAttribute('aria-pressed', String(t === 'dark'));
}
applyTheme(document.documentElement.dataset.theme || (mql.matches ? 'dark' : 'light'));
themeBtn.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem(THEME_KEY, next); } catch { /* ignore */ }
  applyTheme(next);
});
mql.addEventListener('change', (e) => {
  let stored = null;
  try { stored = localStorage.getItem(THEME_KEY); } catch { /* ignore */ }
  if (!stored) applyTheme(e.matches ? 'dark' : 'light');
});

/* ---------- Global shortcuts ---------- */
document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
  if (document.querySelector('dialog[open]')) return;
  const t = e.target;
  if (t.closest('input, textarea, select, [contenteditable="true"], .menu')) {
    if (e.key === 'Escape' && t === search && search.value) { search.value = ''; filters.query = ''; render(); }
    return;
  }
  if (e.key === 'n' || e.key === 'N') { e.preventDefault(); openCardDialog(); }
  else if (e.key === '/') { e.preventDefault(); search.focus(); search.select(); }
  else if (e.key === '?') { e.preventDefault(); $('#help-dialog').showModal(); }
});

/* Sync across tabs */
window.addEventListener('storage', (e) => {
  if (e.key === 'flowboard:board:v1') { state = store.loadState(); render(); }
});

/* ---------- Boot ---------- */
renderLabelFilters();
render(null);
