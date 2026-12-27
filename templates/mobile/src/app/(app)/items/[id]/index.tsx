import { router, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Badge, Button, Card, Divider, EmptyState, LoadingState, Screen, Text } from '@/components';
import { useDeleteItem, useItem } from '@/features/items/queries';
import { statusTone } from '@/features/items/status';
import { confirm } from '@/lib/confirm';
import { errorMessage, timeAgo } from '@/lib/format';
import { itemStatusLabels } from '@/lib/schemas';
import { createStyles } from '@/theme';

export default function ItemDetailScreen() {
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = useItem(id);
  const remove = useDeleteItem();

  if (item.isLoading) return <LoadingState />;
  if (item.isError || !item.data) {
    return (
      <EmptyState
        tone="danger"
        icon="alert-circle-outline"
        title="Item not found"
        message={item.error ? errorMessage(item.error) : undefined}
        actionLabel="Back to items"
        onAction={() => (router.canGoBack() ? router.back() : router.replace('/items'))}
      />
    );
  }

  const data = item.data;

  const onDelete = async () => {
    const ok = await confirm(
      'Delete item?',
      `“${data.title}” will be permanently removed.`,
      'Delete',
    );
    if (!ok) return;
    await remove.mutateAsync(data.id);
    if (router.canGoBack()) router.back();
    else router.replace('/items');
  };

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: data.title }} />
      <View style={styles.header}>
        <Badge label={itemStatusLabels[data.status]} tone={statusTone[data.status]} />
        <Text variant="title" accessibilityRole="header">
          {data.title}
        </Text>
      </View>

      <Card>
        <Text color={data.description ? 'text' : 'textMuted'}>
          {data.description || 'No description.'}
        </Text>
      </Card>

      <Card padded={false}>
        <Meta
          label="Created"
          value={new Date(data.createdAt).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}
        />
        <Divider inset={16} />
        <Meta label="Last updated" value={timeAgo(data.updatedAt)} />
        <Divider inset={16} />
        <Meta label="ID" value={data.id} />
      </Card>

      <View style={styles.actions}>
        <Button
          title="Edit"
          icon="create-outline"
          variant="secondary"
          style={styles.action}
          onPress={() => router.push({ pathname: '/items/[id]/edit', params: { id: data.id } })}
        />
        <Button
          title="Delete"
          icon="trash-outline"
          variant="danger"
          style={styles.action}
          loading={remove.isPending}
          onPress={() => void onDelete()}
        />
      </View>
    </Screen>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  const styles = useStyles();
  return (
    <View style={styles.meta}>
      <Text color="textMuted">{label}</Text>
      <Text variant="label">{value}</Text>
    </View>
  );
}

const useStyles = createStyles((t) => ({
  header: { gap: t.spacing.sm },
  actions: { flexDirection: 'row', gap: t.spacing.md },
  action: { flex: 1 },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: t.spacing.md,
    paddingHorizontal: t.spacing.lg,
    minHeight: 48,
  },
}));
