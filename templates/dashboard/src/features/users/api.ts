/**
 * Users data access: query keys + TanStack Query hooks. Pages import these hooks and never
 * call `api` directly, so endpoint changes live in one file per feature.
 */
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type Paginated } from "@/lib/api";
import type { User, UserInput, UserListParams } from "./types";

export const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (params: UserListParams) => [...userKeys.lists(), params] as const,
  detail: (id: string) => [...userKeys.all, "detail", id] as const,
};

export function useUsers(params: UserListParams) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: ({ signal }) => api.get<Paginated<User>>("/users", { query: { ...params }, signal }),
    placeholderData: keepPreviousData,
  });
}

export function useUser(id: string | undefined) {
  return useQuery({
    queryKey: userKeys.detail(id ?? ""),
    queryFn: ({ signal }) => api.get<User>(`/users/${encodeURIComponent(id!)}`, { signal }),
    enabled: Boolean(id),
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UserInput) => api.post<User>("/users", input),
    onSuccess: () => qc.invalidateQueries({ queryKey: userKeys.lists() }),
  });
}

export function useUpdateUser(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<UserInput>) =>
      api.patch<User>(`/users/${encodeURIComponent(id)}`, input),
    onSuccess: (user) => {
      qc.setQueryData(userKeys.detail(id), user);
      return qc.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/users/${encodeURIComponent(id)}`),
    onSuccess: (_data, id) => {
      qc.removeQueries({ queryKey: userKeys.detail(id) });
      return qc.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}
