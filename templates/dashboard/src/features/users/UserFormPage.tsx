import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, UserX } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { Link, useNavigate, useParams } from "react-router";
import { useToast } from "@/components/toast/toast-context";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card, CardFooter } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/spinner";
import { EmptyState, ErrorState, PageHeader } from "@/components/ui/states";
import { ApiError } from "@/lib/api";
import { useCreateUser, useUpdateUser, useUser } from "./api";
import { userSchema, type UserFormValues } from "./schema";
import { USER_ROLES, USER_STATUSES, USER_TEAMS, type User } from "./types";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const ROLE_HINT: Record<(typeof USER_ROLES)[number], string> = {
  admin: "Full access, including billing and members.",
  editor: "Can create and edit content, but not manage members.",
  viewer: "Read-only access.",
};

const EMPTY: UserFormValues = { name: "", email: "", role: "viewer", status: "invited", team: "" };

/** Handles both /users/new and /users/:id. */
export function UserFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const user = useUser(id);

  const backLink = (
    <Link
      to="/users"
      className={buttonVariants({ variant: "ghost", size: "sm", className: "mb-2 -ml-3" })}
    >
      <ArrowLeft aria-hidden /> Users
    </Link>
  );

  if (isEdit && user.isPending) {
    return (
      <>
        {backLink}
        <Skeleton className="mb-6 h-8 w-56" />
        <Card className="space-y-5 p-6">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-9 w-full" />
            </div>
          ))}
        </Card>
      </>
    );
  }

  if (isEdit && user.isError) {
    const notFound = user.error instanceof ApiError && user.error.status === 404;
    return (
      <>
        {backLink}
        <Card>
          {notFound ? (
            <EmptyState
              icon={<UserX className="size-5" aria-hidden />}
              title="User not found"
              description="It may have been deleted, or the link is wrong."
              action={
                <Link to="/users" className={buttonVariants({ variant: "secondary", size: "sm" })}>
                  Back to users
                </Link>
              }
            />
          ) : (
            <ErrorState description={user.error.message} onRetry={() => void user.refetch()} />
          )}
        </Card>
      </>
    );
  }

  return (
    <>
      {backLink}
      <PageHeader
        title={isEdit ? `Edit ${user.data?.name ?? "user"}` : "Add user"}
        description={isEdit ? "Update profile and access." : "They’ll get an invite email to join."}
      />
      {/* key: reset the form when switching between users */}
      <UserForm key={id ?? "new"} user={user.data} />
    </>
  );
}

function UserForm({ user }: { user?: User }) {
  const navigate = useNavigate();
  const toast = useToast();
  const create = useCreateUser();
  const update = useUpdateUser(user?.id ?? "");
  const mutation = user ? update : create;

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isDirty },
  } = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: user
      ? {
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
          team: user.team,
        }
      : EMPTY,
  });
  const role = useWatch({ control, name: "role" });

  const onSubmit = handleSubmit((values) => {
    mutation.mutate(values, {
      onSuccess: (saved) => {
        toast.success(user ? "Changes saved" : "User created", saved.name);
        navigate("/users");
      },
      onError: (err) => {
        // Map server-side validation (e.g. 409 duplicate email) back onto the field.
        if (err instanceof ApiError && err.status === 409)
          setError("email", { message: err.message });
        else toast.error("Couldn’t save user", err.message);
      },
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      <Card>
        <div className="grid gap-8 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div>
            <h2 className="font-semibold">Profile</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Basic details shown across the workspace.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name" error={errors.name?.message} className="sm:col-span-2">
              <Input autoComplete="off" placeholder="Ada Lovelace" {...register("name")} />
            </Field>
            <Field label="Email" error={errors.email?.message} className="sm:col-span-2">
              <Input
                type="email"
                autoComplete="off"
                placeholder="ada@example.com"
                {...register("email")}
              />
            </Field>
            <Field label="Team" error={errors.team?.message} className="sm:col-span-2">
              <Select {...register("team")}>
                <option value="" disabled>
                  Select a team…
                </option>
                {USER_TEAMS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </div>

        <div className="grid gap-8 border-t border-border p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div>
            <h2 className="font-semibold">Access</h2>
            <p className="mt-1 text-sm text-muted-foreground">What this person can see and do.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Role" error={errors.role?.message} hint={ROLE_HINT[role]}>
              <Select {...register("role")}>
                {USER_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {cap(r)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Status" error={errors.status?.message}>
              <Select {...register("status")}>
                {USER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {cap(s)}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </div>

        <CardFooter>
          <Link to="/users" className={buttonVariants({ variant: "secondary" })}>
            Cancel
          </Link>
          <Button type="submit" loading={mutation.isPending} disabled={Boolean(user) && !isDirty}>
            {user ? "Save changes" : "Create user"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
