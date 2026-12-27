// Demo board used on first visit and by "Reset demo".
import { uid, relativeDate } from './utils.js';

export const LABELS = [
  { id: 'design', name: 'Design', hue: 262 },
  { id: 'frontend', name: 'Frontend', hue: 217 },
  { id: 'backend', name: 'Backend', hue: 172 },
  { id: 'bug', name: 'Bug', hue: 0 },
  { id: 'research', name: 'Research', hue: 36 },
  { id: 'marketing', name: 'Marketing', hue: 322 },
];

export const MEMBERS = [
  { id: 'ak', name: 'Ava Kim', initials: 'AK', hue: 262 },
  { id: 'mr', name: 'Marco Ruiz', initials: 'MR', hue: 200 },
  { id: 'sn', name: 'Sana Noor', initials: 'SN', hue: 150 },
  { id: 'jl', name: 'Jonah Lee', initials: 'JL', hue: 24 },
  { id: 'td', name: 'Tess Duarte', initials: 'TD', hue: 330 },
];

export const PRIORITIES = {
  urgent: { name: 'Urgent', rank: 0 },
  high: { name: 'High', rank: 1 },
  medium: { name: 'Medium', rank: 2 },
  low: { name: 'Low', rank: 3 },
};

export function createSeed() {
  const columns = [
    { id: uid('col'), title: 'To do', limit: 0, cardIds: [] },
    { id: uid('col'), title: 'In progress', limit: 3, cardIds: [] },
    { id: uid('col'), title: 'Review', limit: 2, cardIds: [] },
    { id: uid('col'), title: 'Done', limit: 0, cardIds: [] },
  ];
  const cards = {};
  const add = (colIndex, c) => {
    const id = uid('card');
    cards[id] = {
      id,
      title: c.title,
      description: c.description || '',
      labels: c.labels || [],
      priority: c.priority || 'medium',
      due: c.due ?? '',
      assignee: c.assignee || '',
      createdAt: Date.now(),
    };
    columns[colIndex].cardIds.push(id);
  };

  add(0, { title: 'Onboarding checklist redesign', description: 'Replace the 7-step wizard with a single progressive checklist on the dashboard.', labels: ['design', 'frontend'], priority: 'high', due: relativeDate(6), assignee: 'ak' });
  add(0, { title: 'Competitor pricing teardown', description: 'Compare tiers, seat pricing and annual discounts for the top five alternatives.', labels: ['research'], priority: 'medium', due: relativeDate(10), assignee: 'td' });
  add(0, { title: 'Write launch blog post', description: 'Draft, review with product, and schedule for launch morning.', labels: ['marketing'], priority: 'medium', due: relativeDate(14), assignee: 'td' });
  add(0, { title: 'Rate-limit public API', description: 'Token bucket per workspace; return Retry-After headers.', labels: ['backend'], priority: 'low', due: '', assignee: '' });

  add(1, { title: 'Realtime presence avatars', description: 'Show who is viewing a board. Debounce join/leave events over the socket.', labels: ['frontend', 'backend'], priority: 'high', due: relativeDate(3), assignee: 'mr' });
  add(1, { title: 'Safari drag ghost flicker', description: 'Card preview flashes on iOS 18 when the board auto-scrolls.', labels: ['bug', 'frontend'], priority: 'urgent', due: relativeDate(-1), assignee: 'jl' });
  add(1, { title: 'Usage-based billing webhooks', description: 'Emit metered events to the billing provider and reconcile nightly.', labels: ['backend'], priority: 'medium', due: relativeDate(8), assignee: 'sn' });

  add(2, { title: 'Dark mode colour tokens', description: 'Audit contrast for all semantic tokens; target WCAG AA everywhere.', labels: ['design'], priority: 'medium', due: relativeDate(1), assignee: 'ak' });
  add(2, { title: 'CSV export for reports', description: '', labels: ['backend', 'frontend'], priority: 'low', due: relativeDate(4), assignee: 'sn' });

  add(3, { title: 'Customer interviews round 2', description: '12 interviews synthesised into the insights doc.', labels: ['research'], priority: 'medium', due: relativeDate(-6), assignee: 'td' });
  add(3, { title: 'Fix timezone drift in due dates', description: 'Store dates as calendar days, not timestamps.', labels: ['bug', 'backend'], priority: 'high', due: relativeDate(-3), assignee: 'jl' });
  add(3, { title: 'New marketing site hero', labels: ['design', 'marketing'], priority: 'low', due: relativeDate(-9), assignee: 'ak' });

  return { version: 1, columns, cards };
}
