import { router, Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  TextInput,
  View,
} from 'react-native';

import { Divider, EmptyState, Icon, ListItem, LoadingState, Screen, Text } from '@/components';
import { useItemsInfinite } from '@/features/items/queries';
import { ItemMeta } from '@/features/items/ItemMeta';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { errorMessage } from '@/lib/format';
import { createStyles, useTheme } from '@/theme';

export default function ItemsScreen() {
  const t = useTheme();
  const styles = useStyles();
  const [search, setSearch] = useState('');
  const query = useDebouncedValue(search.trim(), 300);
  const list = useItemsInfinite(query);

  const items = useMemo(() => list.data?.pages.flatMap((p) => p.items) ?? [], [list.data]);
  const total = list.data?.pages[0]?.total;

  return (
    <Screen scroll={false} padded={false}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              onPress={() => router.push('/items/new')}
              accessibilityRole="button"
              accessibilityLabel="Create new item"
              hitSlop={8}
              style={styles.headerButton}>
              <Icon name="add-circle" size={28} color="primary" />
            </Pressable>
          ),
        }}
      />

      <View style={styles.searchWrap}>
        <View style={styles.search}>
          <Icon name="search" size={18} color="textMuted" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search items"
            placeholderTextColor={t.colors.textMuted}
            accessibilityLabel="Search items"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            clearButtonMode="while-editing"
            style={[styles.searchInput, { outlineStyle: 'none' } as object]}
          />
          {search ? (
            <Pressable
              onPress={() => setSearch('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              hitSlop={8}>
              <Icon name="close-circle" size={18} color="textMuted" />
            </Pressable>
          ) : null}
        </View>
        {total !== undefined ? (
          <Text variant="caption" color="textMuted">
            {total} {total === 1 ? 'item' : 'items'}
            {query ? ` matching “${query}”` : ''}
          </Text>
        ) : null}
      </View>

      {list.isLoading ? (
        <LoadingState label="Loading items…" />
      ) : list.isError && !items.length ? (
        <EmptyState
          tone="danger"
          icon="cloud-offline-outline"
          title="Couldn't load items"
          message={errorMessage(list.error)}
          actionLabel="Try again"
          onAction={() => void list.refetch()}
        />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={items.length ? styles.listContent : styles.emptyContent}
          ItemSeparatorComponent={() => <Divider inset={16} />}
          renderItem={({ item }) => (
            <ListItem
              title={item.title}
              subtitle={item.description || 'No description'}
              subtitleLines={1}
              meta={<ItemMeta item={item} />}
              onPress={() => router.push({ pathname: '/items/[id]', params: { id: item.id } })}
            />
          )}
          refreshControl={
            <RefreshControl
              refreshing={list.isRefetching && !list.isFetchingNextPage}
              onRefresh={() => void list.refetch()}
              tintColor={t.colors.primary}
            />
          }
          onEndReachedThreshold={0.4}
          onEndReached={() => {
            if (list.hasNextPage && !list.isFetchingNextPage) void list.fetchNextPage();
          }}
          ListEmptyComponent={
            <EmptyState
              icon={query ? 'search-outline' : 'file-tray-outline'}
              title={query ? 'No matches' : 'No items yet'}
              message={
                query
                  ? `Nothing matches “${query}”. Try another search.`
                  : 'Tap + to create your first item.'
              }
              actionLabel={query ? 'Clear search' : 'Create item'}
              onAction={() => (query ? setSearch('') : router.push('/items/new'))}
            />
          }
          ListFooterComponent={
            list.isFetchingNextPage ? (
              <ActivityIndicator style={styles.footer} color={t.colors.primary} />
            ) : items.length && !list.hasNextPage ? (
              <Text variant="caption" color="textMuted" align="center" style={styles.footer}>
                You&apos;re all caught up
              </Text>
            ) : undefined
          }
        />
      )}
    </Screen>
  );
}

const useStyles = createStyles((t) => ({
  headerButton: { marginHorizontal: t.spacing.md },
  searchWrap: { padding: t.spacing.lg, paddingBottom: t.spacing.sm, gap: t.spacing.sm },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing.sm,
    paddingHorizontal: t.spacing.md,
    minHeight: 44,
    borderRadius: t.radius.md,
    backgroundColor: t.colors.surface,
    borderWidth: 1,
    borderColor: t.colors.border,
  },
  searchInput: { flex: 1, color: t.colors.text, fontSize: 15, paddingVertical: 10 },
  listContent: {
    marginHorizontal: t.spacing.lg,
    marginBottom: t.spacing.lg,
    backgroundColor: t.colors.surface,
    borderRadius: t.radius.lg,
    borderWidth: 1,
    borderColor: t.colors.border,
    overflow: 'hidden',
  },
  emptyContent: { flexGrow: 1 },
  footer: { padding: t.spacing.lg },
}));
