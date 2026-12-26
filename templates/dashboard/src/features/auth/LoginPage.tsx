import { zodResolver } from "@hookform/resolvers/zod";
import { Info } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useLocation, useNavigate } from "react-router";
import { z } from "zod";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Field, Input, PasswordInput } from "@/components/ui/form";
import { site } from "@/config/site";
import { isMockApi } from "@/lib/api";
import { useAuth } from "./auth-context";

const loginSchema = z.object({
  email: z.string().trim().pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Enter your password."),
});
type LoginValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  if (isAuthenticated) return <Navigate to={from} replace />;

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await login(values);
      navigate(from, { replace: true });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Sign-in failed. Please try again.");
    }
  });

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <main className="flex flex-col px-6 py-8 sm:px-10">
        <Logo />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Welcome back. Enter your details to continue.
          </p>

          {isMockApi && (
            <div className="mt-6 flex gap-3 rounded-lg border border-brand/25 bg-primary-soft p-3 text-sm">
              <Info className="mt-0.5 size-4 shrink-0 text-primary-text" aria-hidden />
              <div>
                <p className="font-medium text-foreground">Demo mode</p>
                <p className="mt-0.5 text-muted-foreground">
                  Any email and password will work.{" "}
                  <button
                    type="button"
                    className="font-medium text-primary-text underline underline-offset-2"
                    onClick={() => {
                      setValue("email", "jordan.avery@example.com", { shouldValidate: true });
                      setValue("password", "demo1234", { shouldValidate: true });
                    }}
                  >
                    Fill demo credentials
                  </button>
                </p>
              </div>
            </div>
          )}

          <form onSubmit={onSubmit} noValidate className="mt-6 grid gap-4">
            {formError && (
              <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
                {formError}
              </p>
            )}
            <Field label="Email" error={errors.email?.message}>
              <Input
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register("email")}
              />
            </Field>
            <Field label="Password" error={errors.password?.message}>
              <PasswordInput autoComplete="current-password" {...register("password")} />
            </Field>
            <Button type="submit" loading={isSubmitting} className="mt-2 w-full">
              Sign in
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Trouble signing in?{" "}
            <a
              href={`mailto:${site.supportEmail}`}
              className="font-medium text-primary-text hover:underline"
            >
              Contact support
            </a>
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} {site.name}
        </p>
      </main>

      <aside
        aria-hidden
        className="relative hidden overflow-hidden bg-brand lg:block"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgb(255 255 255 / 0.18), transparent 40%), radial-gradient(circle at 80% 70%, rgb(0 0 0 / 0.25), transparent 45%)",
        }}
      >
        <div className="absolute inset-0 [background-image:linear-gradient(rgb(255_255_255)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255)_1px,transparent_1px)] [background-size:44px_44px] opacity-[0.12]" />
        <div className="relative flex h-full flex-col justify-end p-12 text-brand-foreground">
          <div className="mb-10 max-w-md rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm">
            <p className="text-sm text-white/80">Revenue this month</p>
            <p className="mt-1 text-3xl font-semibold">$128,430</p>
            <svg viewBox="0 0 300 60" className="mt-4 h-14 w-full" fill="none">
              <path
                d="M0 48 L30 42 L60 45 L90 30 L120 34 L150 22 L180 26 L210 14 L240 18 L270 8 L300 10"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <p className="max-w-md text-2xl leading-snug font-semibold text-balance">
            Everything your team needs to run operations, in one calm place.
          </p>
          <p className="mt-3 text-white/75">{site.description}</p>
        </div>
      </aside>
    </div>
  );
}
