// Board state + persistence. All mutations go through these helpers.
import { createSeed } from './seed.js';
import { uid } from './utils.js';

const KEY = 'flowboard:board:v1';

function isValid(s) {
  return s && s.version === 1 && Array.isArray(s.columns) && s.cards && typeof s.cards === 'object'
    && s.columns.every((c) => c && typeof c.id === 'string' && Array.isArray(c.cardIds));
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (isValid(parsed)) {
        // Drop dangling ids defensively.
        parsed.columns.forEach((c) => { c.cardIds = c.cardIds.filter((id) => parsed.cards[id]); });
        return parsed;
      }
    }
  } catch { /* fall through to seed */ }
  return createSeed();
}

export function saveState(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full / private mode */ }
}

export const snapshot = (state) => JSON.parse(JSON.stringify(state));

export function findColumnOf(state, cardId) {
  return state.columns.find((c) => c.cardIds.includes(cardId));
}

export function addCard(state, columnId, data) {
  const id = uid('card');
  state.cards[id] = { id, createdAt: Date.now(), ...data };
  const col = state.columns.find((c) => c.id === columnId) || state.columns[0];
  col.cardIds.push(id);
  return id;
}

export function updateCard(state, id, data) {
  Object.assign(state.cards[id], data);
}

export function deleteCard(state, id) {
  const col = findColumnOf(state, id);
  if (col) col.cardIds = col.cardIds.filter((x) => x !== id);
  delete state.cards[id];
}

/** Move card into column `toId`, placed before `beforeId` (or at the end when null). */
export function moveCard(state, cardId, toId, beforeId = null) {
  const from = findColumnOf(state, cardId);
  const to = state.columns.find((c) => c.id === toId);
  if (!from || !to || cardId === beforeId) return false;
  from.cardIds = from.cardIds.filter((x) => x !== cardId);
  const idx = beforeId ? to.cardIds.indexOf(beforeId) : -1;
  if (idx === -1) to.cardIds.push(cardId);
  else to.cardIds.splice(idx, 0, cardId);
  return true;
}

export function addColumn(state, title, limit = 0) {
  const id = uid('col');
  state.columns.push({ id, title, limit, cardIds: [] });
  return id;
}

export function updateColumn(state, id, data) {
  Object.assign(state.columns.find((c) => c.id === id), data);
}

export function deleteColumn(state, id) {
  const col = state.columns.find((c) => c.id === id);
  if (!col) return;
  col.cardIds.forEach((cid) => delete state.cards[cid]);
  state.columns = state.columns.filter((c) => c.id !== id);
}

export function moveColumn(state, id, delta) {
  const i = state.columns.findIndex((c) => c.id === id);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= state.columns.length) return false;
  const [col] = state.columns.splice(i, 1);
  state.columns.splice(j, 0, col);
  return true;
}

export function resetState() {
  return createSeed();
}
