import { createMockApi } from '../mock-api';

const api = () => createMockApi({ latency: 0, count: 25 });

describe('mock API', () => {
  it('paginates with a cursor', async () => {
    const client = api();
    const first = await client.items.list({ limit: 10 });
    expect(first.items).toHaveLength(10);
    expect(first.total).toBe(25);
    expect(first.nextCursor).toBe('10');

    const last = await client.items.list({ limit: 10, cursor: '20' });
    expect(last.items).toHaveLength(5);
    expect(last.nextCursor).toBeNull();
  });

  it('filters by search term', async () => {
    const page = await api().items.list({ search: 'release notes' });
    expect(page.items.length).toBeGreaterThan(0);
    expect(page.items.every((i) => i.title.toLowerCase().includes('release notes'))).toBe(true);
  });

  it('creates, updates and deletes items', async () => {
    const client = api();
    const created = await client.items.create({ title: 'Test', description: '', status: 'todo' });
    expect((await client.items.get(created.id)).title).toBe('Test');

    const updated = await client.items.update(created.id, { status: 'done' });
    expect(updated.status).toBe('done');
    expect((await client.stats()).total).toBe(26);

    await client.items.remove(created.id);
    await expect(client.items.get(created.id)).rejects.toThrow('not found');
  });

  it('simulates a network error when searching for "error"', async () => {
    await expect(api().items.list({ search: 'error' })).rejects.toThrow('Simulated');
  });
});
