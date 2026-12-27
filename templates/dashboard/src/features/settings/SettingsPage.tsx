import { zodResolver } from "@hookform/resolvers/zod";
import { Monitor, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTheme, type ThemePreference } from "@/app/theme/theme-context";
import { useToast } from "@/components/toast/toast-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Field, Input, Switch, Textarea } from "@/components/ui/form";
import { Skeleton } from "@/components/ui/spinner";
import { ErrorState, PageHeader } from "@/components/ui/states";
import { storageKeys } from "@/config/site";
import { useAuth } from "@/features/auth/auth-context";
import { cn } from "@/lib/utils";
import {
  profileSchema,
  useProfile,
  useUpdateProfile,
  type Profile,
  type ProfileValues,
} from "./api";

export function SettingsPage() {
  const profile = useProfile();
  return (
    <>
      <PageHeader title="Settings" description="Manage your profile and preferences." />
      <div className="grid max-w-3xl gap-6">
        {profile.isPending ? (
          <Card className="space-y-5 p-6">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-9 w-full" />
              </div>
            ))}
          </Card>
        ) : profile.isError ? (
          <Card>
            <ErrorState
              description={profile.error.message}
              onRetry={() => void profile.refetch()}
            />
          </Card>
        ) : (
          <ProfileForm profile={profile.data} />
        )}
        <Preferences />
      </div>
    </>
  );
}

function ProfileForm({ profile }: { profile: Profile }) {
  const toast = useToast();
  const { updateUser } = useAuth();
  const mutation = useUpdateProfile();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: profile.name, email: profile.email, bio: profile.bio },
  });

  const onSubmit = handleSubmit((values) =>
    mutation.mutate(values, {
      onSuccess: (saved) => {
        updateUser({ name: saved.name, email: saved.email });
        reset({ name: saved.name, email: saved.email, bio: saved.bio });
        toast.success("Profile updated");
      },
      onError: (err) => toast.error("Couldn’t save profile", err.message),
    }),
  );

  return (
    <Card>
      <form onSubmit={onSubmit} noValidate>
        <CardHeader title="Profile" description="How you appear to teammates." />
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" error={errors.name?.message}>
            <Input autoComplete="name" {...register("name")} />
          </Field>
          <Field label="Email" error={errors.email?.message}>
            <Input type="email" autoComplete="email" {...register("email")} />
          </Field>
          <Field
            label="Bio"
            error={errors.bio?.message}
            hint="Max 160 characters."
            className="sm:col-span-2"
          >
            <Textarea rows={3} {...register("bio")} />
          </Field>
        </CardContent>
        <CardFooter>
          <Button
            variant="secondary"
            disabled={!isDirty || mutation.isPending}
            onClick={() => reset()}
          >
            Discard
          </Button>
          <Button type="submit" loading={mutation.isPending} disabled={!isDirty}>
            Save profile
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

const THEMES: Array<{ value: ThemePreference; label: string; icon: typeof Sun }> = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

interface NotificationPrefs {
  productUpdates: boolean;
  weeklyDigest: boolean;
  securityAlerts: boolean;
}

const PREFS_KEY = storageKeys.prefs;
const DEFAULT_PREFS: NotificationPrefs = {
  productUpdates: true,
  weeklyDigest: false,
  securityAlerts: true,
};

function loadPrefs(): NotificationPrefs {
  try {
    return { ...DEFAULT_PREFS, ...(JSON.parse(localStorage.getItem(PREFS_KEY) ?? "{}") as object) };
  } catch {
    return DEFAULT_PREFS;
  }
}

function Preferences() {
  const { theme, setTheme } = useTheme();
  const [prefs, setPrefs] = useState(loadPrefs);
  const set = (key: keyof NotificationPrefs) => (value: boolean) => {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    localStorage.setItem(PREFS_KEY, JSON.stringify(next));
  };

  return (
    <Card>
      <CardHeader title="Preferences" description="Saved on this device." />
      <CardContent className="grid gap-6">
        <fieldset>
          <legend className="text-sm font-medium">Appearance</legend>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:max-w-md">
            {THEMES.map(({ value, label, icon: Icon }) => (
              <label
                key={value}
                className={cn(
                  "flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-border p-3 text-sm transition-colors hover:border-border-strong has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand",
                  theme === value &&
                    "border-brand bg-primary-soft text-primary-text hover:border-brand",
                )}
              >
                <input
                  type="radio"
                  name="theme"
                  value={value}
                  checked={theme === value}
                  onChange={() => setTheme(value)}
                  className="sr-only"
                />
                <Icon className="size-5" aria-hidden />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="grid gap-4">
          <legend className="mb-2 text-sm font-medium">Email notifications</legend>
          <Switch
            label="Product updates"
            description="News about features and improvements."
            checked={prefs.productUpdates}
            onCheckedChange={set("productUpdates")}
          />
          <Switch
            label="Weekly digest"
            description="A summary of workspace activity every Monday."
            checked={prefs.weeklyDigest}
            onCheckedChange={set("weeklyDigest")}
          />
          <Switch
            label="Security alerts"
            description="New sign-ins and permission changes."
            checked={prefs.securityAlerts}
            onCheckedChange={set("securityAlerts")}
          />
        </fieldset>
      </CardContent>
    </Card>
  );
}
