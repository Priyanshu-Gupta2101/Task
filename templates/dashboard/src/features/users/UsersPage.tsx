import { Copy, MoreHorizontal, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { DataTable, type Column, type SortState } from "@/components/data-table/DataTable";
import { useToast } from "@/components/toast/toast-context";
import { Avatar, Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { DropdownItem, DropdownMenu, DropdownSeparator } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/form";
import { EmptyState, PageHeader } from "@/components/ui/states";
import { useDebouncedValue } from "@/lib/hooks";
import { format } from "@/lib/utils";
import { useDeleteUser, useUsers } from "./api";
import { RoleBadge, StatusBadge } from "./components/badges";
import type { User, UserListParams, UserSortKey } from "./types";

const SORTABLE: UserSortKey[] = ["name", "email", "role", "status", "createdAt"];
const PAGE_SIZES = [10, 20, 50];

/** Table state lives in the URL so it survives reloads and can be shared / bookmarked. */
function useUserListParams() {
  const [params, setParams] = useSearchParams();
  const sortParam = params.get("sort") as UserSortKey | null;
  const size = Number(params.get("size"));
  const value: UserListParams = {
    page: Math.max(1, Number(params.get("page")) || 1),
    pageSize: PAGE_SIZES.includes(size) ? size : 10,
    q: params.get("q") ?? "",
    sort: sortParam && SORTABLE.includes(sortParam) ? sortParam : undefined,
    order: params.get("order") === "desc" ? "desc" : "asc",
  };

  const update = (patch: Record<string, string | number | null | undefined>) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        for (const [k, v] of Object.entries(patch)) {
          if (v === null || v === undefined || v === "" || (k === "page" && v === 1))
            next.delete(k);
          else next.set(k, String(v));
        }
        return next;
      },
      { replace: true },
    );

  return [value, update] as const;
}

export function UsersPage() {
  const [params, update] = useUserListParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data, isPending, isFetching, error, refetch } = useUsers(params);
  const deleteUser = useDeleteUser();
  const [pendingDelete, setPendingDelete] = useState<User | null>(null);

  // Search box: local state, pushed to the URL after typing pauses.
  const urlQ = params.q ?? "";
  const [search, setSearch] = useState(urlQ);
  const [prevUrlQ, setPrevUrlQ] = useState(urlQ);
  const debounced = useDebouncedValue(search, 300);
  if (urlQ !== prevUrlQ) {
    // URL changed from outside (e.g. the top-bar search) — sync the input.
    setPrevUrlQ(urlQ);
    if (urlQ !== debounced) setSearch(urlQ);
  }
  useEffect(() => {
    if (debounced.trim() !== urlQ) update({ q: debounced.trim(), page: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only react to the debounced value
  }, [debounced]);

  const columns = useMemo<Column<User>[]>(
    () => [
      {
        id: "name",
        header: "Name",
        sortable: true,
        cell: (u) => (
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={u.name} />
            <div className="min-w-0">
              <Link
                to={`/users/${u.id}`}
                className="block truncate font-medium hover:text-primary-text hover:underline"
              >
                {u.name}
              </Link>
              <p className="truncate text-xs text-muted-foreground">{u.email}</p>
              <div className="mt-1 sm:hidden">
                <StatusBadge status={u.status} />
              </div>
            </div>
          </div>
        ),
      },
      {
        id: "role",
        header: "Role",
        sortable: true,
        hideBelow: "sm",
        cell: (u) => <RoleBadge role={u.role} />,
      },
      {
        id: "status",
        header: "Status",
        sortable: true,
        hideBelow: "sm",
        cell: (u) => <StatusBadge status={u.status} />,
      },
      {
        id: "team",
        header: "Team",
        hideBelow: "md",
        cell: (u) => <span className="text-muted-foreground">{u.team}</span>,
      },
      {
        id: "createdAt",
        header: "Joined",
        sortable: true,
        hideBelow: "lg",
        cell: (u) => (
          <time dateTime={u.createdAt} className="whitespace-nowrap text-muted-foreground">
            {format.date(u.createdAt)}
          </time>
        ),
      },
      {
        id: "lastActiveAt",
        header: "Last active",
        hideBelow: "lg",
        cell: (u) =>
          u.lastActiveAt ? (
            <span className="whitespace-nowrap text-muted-foreground">
              {format.relative(u.lastActiveAt)}
            </span>
          ) : (
            <Badge>Never</Badge>
          ),
      },
    ],
    [],
  );

  const sort: SortState | null = params.sort
    ? { id: params.sort, desc: params.order === "desc" }
    : null;

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const user = pendingDelete;
    deleteUser.mutate(user.id, {
      onSuccess: () => {
        toast.success("User deleted", `${user.name} no longer has access.`);
        setPendingDelete(null);
        // Step back a page if we just removed the last row on it.
        if (data && data.data.length === 1 && params.page > 1) update({ page: params.page - 1 });
      },
      onError: (err) => toast.error("Couldn’t delete user", err.message),
    });
  };

  return (
    <>
      <PageHeader
        title="Users"
        description="Manage who has access to your workspace."
        actions={
          <Link to="/users/new" className={buttonVariants()}>
            <Plus aria-hidden /> Add user
          </Link>
        }
      />

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
          <div className="relative w-full sm:max-w-xs">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, team…"
              aria-label="Search users"
              className="pl-9 [&::-webkit-search-cancel-button]:hidden"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            )}
          </div>
          {data && (
            <p className="text-sm text-muted-foreground sm:ml-auto" aria-live="polite">
              {format.number(data.total)} {data.total === 1 ? "user" : "users"}
            </p>
          )}
        </div>

        <DataTable
          caption="Users"
          columns={columns}
          rows={data?.data}
          getRowId={(u) => u.id}
          isLoading={isPending}
          isFetching={isFetching}
          error={error}
          onRetry={() => void refetch()}
          sort={sort}
          onSortChange={(s) =>
            update({ sort: s?.id ?? null, order: s?.desc ? "desc" : null, page: 1 })
          }
          page={params.page}
          pageSize={params.pageSize}
          total={data?.total}
          onPageChange={(page) => update({ page })}
          onPageSizeChange={(size) => update({ size: size === 10 ? null : size, page: 1 })}
          pageSizeOptions={PAGE_SIZES}
          emptyState={
            <EmptyState
              title={params.q ? "No users match your search" : "No users yet"}
              description={
                params.q
                  ? `Nothing found for “${params.q}”. Try a different term.`
                  : "Add your first user to get started."
              }
              action={
                params.q ? (
                  <Button variant="secondary" size="sm" onClick={() => setSearch("")}>
                    Clear search
                  </Button>
                ) : (
                  <Link to="/users/new" className={buttonVariants({ size: "sm" })}>
                    <Plus aria-hidden /> Add user
                  </Link>
                )
              }
            />
          }
          rowActions={(u) => (
            <DropdownMenu
              trigger={(props) => (
                <Button
                  {...props}
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Actions for ${u.name}`}
                >
                  <MoreHorizontal aria-hidden />
                </Button>
              )}
            >
              <DropdownItem
                icon={<Pencil aria-hidden />}
                onSelect={() => navigate(`/users/${u.id}`)}
              >
                Edit
              </DropdownItem>
              <DropdownItem
                icon={<Copy aria-hidden />}
                onSelect={() => {
                  void navigator.clipboard
                    ?.writeText(u.email)
                    .then(() => toast.success("Email copied", u.email))
                    .catch(() => toast.error("Couldn’t copy to clipboard"));
                }}
              >
                Copy email
              </DropdownItem>
              <DropdownSeparator />
              <DropdownItem
                tone="danger"
                icon={<Trash2 aria-hidden />}
                onSelect={() => setPendingDelete(u)}
              >
                Delete
              </DropdownItem>
            </DropdownMenu>
          )}
        />
      </Card>

      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Delete user?"
        description={
          <>
            <span className="font-medium text-foreground">{pendingDelete?.name}</span> will lose
            access immediately. This can’t be undone.
          </>
        }
        confirmLabel="Delete user"
        tone="danger"
        loading={deleteUser.isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
