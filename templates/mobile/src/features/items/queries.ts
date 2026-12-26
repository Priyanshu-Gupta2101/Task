import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';

import { api } from '@/lib/api';
import type { Item, ItemInput, Page } from '@/lib/schemas';

/** Centralised query keys -- invalidate by prefix, e.g. `itemKeys.all`. */
export const itemKeys = {
  all: ['items'] as const,
  list: (search: string) => [...itemKeys.all, 'list', search] as const,
  detail: (id: string) => [...itemKeys.all, 'detail', id] as const,
  stats: ['stats'] as const,
};

export function useItemsInfinite(search: string) {
  return useInfiniteQuery({
    queryKey: itemKeys.list(search),
    queryFn: ({ pageParam }) => api.items.list({ cursor: pageParam, search }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
}

export function useRecentItems(limit = 3) {
  return useQuery({
    queryKey: [...itemKeys.all, 'recent', limit],
    queryFn: () => api.items.list({ limit }),
    select: (page) => page.items,
  });
}

export function useItem(id: string) {
  const qc = useQueryClient();
  return useQuery({
    queryKey: itemKeys.detail(id),
    queryFn: () => api.items.get(id),
    // Show the list's copy instantly while the detail request is in flight.
    placeholderData: () => {
      for (const [, data] of qc.getQueriesData<ItemsPages>({
        queryKey: [...itemKeys.all, 'list'],
      })) {
        const hit = data?.pages.flatMap((p) => p.items).find((i) => i.id === id);
        if (hit) return hit;
      }
      return undefined;
    },
  });
}

export function useStats() {
  return useQuery({ queryKey: itemKeys.stats, queryFn: api.stats });
}

export function useSaveItem(id?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ItemInput) => (id ? api.items.update(id, input) : api.items.create(input)),
    onSuccess: (item) => {
      qc.setQueryData(itemKeys.detail(item.id), item);
      void qc.invalidateQueries({ queryKey: itemKeys.all });
      void qc.invalidateQueries({ queryKey: itemKeys.stats });
    },
  });
}

export function useDeleteItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.items.remove(id),
    onSuccess: (_, id) => {
      qc.removeQueries({ queryKey: itemKeys.detail(id) });
      void qc.invalidateQueries({ queryKey: itemKeys.all });
      void qc.invalidateQueries({ queryKey: itemKeys.stats });
    },
  });
}

export type ItemsPages = InfiniteData<Page<Item>>;
