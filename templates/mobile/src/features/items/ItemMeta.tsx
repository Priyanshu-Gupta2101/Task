import { Badge, Text } from '@/components';
import { timeAgo } from '@/lib/format';
import { itemStatusLabels, type Item } from '@/lib/schemas';
import { statusTone } from './status';

/** Status badge + relative "updated" time, used in list rows. */
export function ItemMeta({ item }: { item: Item }) {
  return (
    <>
      <Badge label={itemStatusLabels[item.status]} tone={statusTone[item.status]} />
      <Text variant="caption" color="textMuted">
        Updated {timeAgo(item.updatedAt)}
      </Text>
    </>
  );
}
