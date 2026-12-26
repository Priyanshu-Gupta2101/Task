import type { ApiClient } from './api';
import type { Item, ItemInput, Stats } from './schemas';

/**
 * In-memory mock backend. Data resets on reload.
 * Tip: search for "error" in the Items tab to preview the error state.
 */

const TITLES = [
  'Kick-off call with client',
  'Draft onboarding flow',
  'Review pull request #42',
  'Set up push notifications',
  'Write release notes',
  'Fix login edge case',
  'Design empty states',
  'Update app icon',
  'Profile screen polish',
  'Add analytics events',
  'Accessibility audit',
  'Prepare TestFlight build',
  'Refactor API client',
  'Plan sprint backlog',
];

const DESCRIPTIONS = [
  'Agenda, goals and timeline for the first milestone.',
  'Welcome screens, permissions prompt and first-run tips.',
  'Check edge cases and leave feedback before merge.',
  'Register device tokens and handle notification taps.',
  'Summarise new features and fixes for the store listing.',
  '',
  'Friendly copy and an action for every empty list.',
];

const STATUSES: Item['status'][] = ['todo', 'in_progress', 'done'];

function seed(count: number): Item[] {
  const now = Date.now();
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(now - i * 1000 * 60 * 60 * 7).toISOString();
    return {
      id: String(count - i),
      title: `${TITLES[i % TITLES.length]}${i >= TITLES.length ? ` (${Math.floor(i / TITLES.length) + 1})` : ''}`,
      description: DESCRIPTIONS[i % DESCRIPTIONS.length] ?? '',
      status: STATUSES[i % STATUSES.length] ?? 'todo',
      createdAt: date,
      updatedAt: date,
    };
  });
}

export class MockNotFoundError extends Error {
  status = 404;
}

export function createMockApi({
  latency = 600,
  count = 42,
}: { latency?: number; count?: number } = {}): ApiClient {
  let items = seed(count);
  let nextId = count + 1;

  const delay = <T>(value: () => T) =>
    new Promise<T>((resolve, reject) =>
      setTimeout(() => {
        try {
          resolve(value());
        } catch (err) {
          reject(err);
        }
      }, latency),
    );

  const find = (id: string) => {
    const item = items.find((i) => i.id === id);
    if (!item) throw new MockNotFoundError(`Item ${id} not found`);
    return item;
  };

  return {
    auth: {
      signIn: ({ email }) =>
        delay(() => ({
          token: `mock-token-${Date.now()}`,
          user: { id: 'u1', email, name: nameFromEmail(email) },
        })),
      me: () => delay(() => ({ id: 'u1', email: 'demo@example.com', name: 'Demo User' })),
    },
    items: {
      list: ({ cursor, search, limit = 15 } = {}) =>
        delay(() => {
          const q = search?.trim().toLowerCase() ?? '';
          if (q === 'error') throw new Error('Simulated network error (mock API)');
          const filtered = q
            ? items.filter(
                (i) => i.title.toLowerCase().includes(q) || i.description.toLowerCase().includes(q),
              )
            : items;
          const start = cursor ? Number(cursor) : 0;
          const end = start + limit;
          return {
            items: filtered.slice(start, end),
            nextCursor: end < filtered.length ? String(end) : null,
            total: filtered.length,
          };
        }),
      get: (id) => delay(() => ({ ...find(id) })),
      create: (input: ItemInput) =>
        delay(() => {
          const now = new Date().toISOString();
          const item: Item = { ...input, id: String(nextId++), createdAt: now, updatedAt: now };
          items = [item, ...items];
          return item;
        }),
      update: (id, input) =>
        delay(() => {
          const updated: Item = { ...find(id), ...input, updatedAt: new Date().toISOString() };
          items = items.map((i) => (i.id === id ? updated : i));
          return updated;
        }),
      remove: (id) =>
        delay(() => {
          find(id);
          items = items.filter((i) => i.id !== id);
        }),
    },
    stats: () =>
      delay((): Stats => ({
        total: items.length,
        todo: items.filter((i) => i.status === 'todo').length,
        inProgress: items.filter((i) => i.status === 'in_progress').length,
        done: items.filter((i) => i.status === 'done').length,
      })),
  };
}

function nameFromEmail(email: string) {
  const local = email.split('@')[0] ?? 'there';
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
