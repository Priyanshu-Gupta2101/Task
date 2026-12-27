import type { BadgeTone } from '@/components';
import { itemStatuses, itemStatusLabels, type ItemStatus } from '@/lib/schemas';

export const statusTone: Record<ItemStatus, BadgeTone> = {
  todo: 'warning',
  in_progress: 'primary',
  done: 'success',
};

export const statusOptions = itemStatuses.map((value) => ({
  value,
  label: itemStatusLabels[value],
}));
