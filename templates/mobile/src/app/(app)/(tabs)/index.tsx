import { router } from 'expo-router';
import { RefreshControl, View } from 'react-native';

import {
  Button,
  Card,
  Divider,
  EmptyState,
  ListItem,
  LoadingState,
  Screen,
  StatCard,
  Text,
} from '@/components';
import { useSession } from '@/features/auth/SessionProvider';
import { ItemMeta } from '@/features/items/ItemMeta';
import { useRecentItems, useStats } from '@/features/items/queries';
import { greeting } from '@/lib/format';
import { createStyles } from '@/theme';

export default function HomeScreen() {
  const styles = useStyles();
  const { session } = useSession();
  const stats = useStats();
  const recent = useRecentItems(4);
  const firstName = session?.user.name.split(' ')[0] ?? 'there';

  const refreshing = (stats.isRefetching || recent.isRefetching) && !stats.isLoading;
  const onRefresh = () => {
    void stats.refetch();
    void recent.refetch();
  };

  return (
    <Screen
      edges={['top']}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text variant="caption" color="textMuted">
            {greeting()}
          </Text>
          <Text variant="title" accessibilityRole="header">
            Hi, {firstName}
          </Text>
        </View>
        <Button
          title="New"
          icon="add"
          size="sm"
          onPress={() => router.push('/items/new')}
          accessibilityLabel="Create new item"
        />
      </View>

      <View style={styles.grid}>
        <StatCard label="Total items" value={stats.data?.total} icon="albums-outline" />
        <StatCard label="To do" value={stats.data?.todo} icon="ellipse-outline" tone="warning" />
        <StatCard
          label="In progress"
          value={stats.data?.inProgress}
          icon="time-outline"
          tone="primary"
        />
        <StatCard
          label="Done"
          value={stats.data?.done}
          icon="checkmark-circle-outline"
          tone="success"
        />
      </View>

      <View style={styles.sectionHeader}>
        <Text variant="heading" accessibilityRole="header">
          Recent items
        </Text>
        <Button title="View all" variant="ghost" size="sm" onPress={() => router.push('/items')} />
      </View>

      <Card padded={false}>
        {recent.isLoading ? (
          <LoadingState />
        ) : recent.isError ? (
          <EmptyState
            tone="danger"
            icon="cloud-offline-outline"
            title="Couldn't load items"
            actionLabel="Try again"
            onAction={() => void recent.refetch()}
          />
        ) : !recent.data?.length ? (
          <EmptyState
            title="Nothing here yet"
            message="Create your first item to see it here."
            actionLabel="Create item"
            onAction={() => router.push('/items/new')}
          />
        ) : (
          recent.data.map((item, i) => (
            <View key={item.id}>
              {i > 0 ? <Divider inset={16} /> : null}
              <ListItem
                title={item.title}
                meta={<ItemMeta item={item} />}
                onPress={() => router.push({ pathname: '/items/[id]', params: { id: item.id } })}
              />
            </View>
          ))
        )}
      </Card>
    </Screen>
  );
}

const useStyles = createStyles((t) => ({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: t.spacing.md,
  },
  headerText: { flex: 1, gap: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.md },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: t.spacing.sm,
    marginBottom: -t.spacing.sm,
  },
}));
