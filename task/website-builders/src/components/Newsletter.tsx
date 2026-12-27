import { useState, type FormEvent } from "react";
import { CheckIcon, MailIcon } from "./Icons";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validateEmail(value: string): string | null {
  const v = value.trim();
  if (!v) return "Please enter your email address.";
  if (!EMAIL_RE.test(v)) return "That doesn’t look like a valid email — check for typos.";
  return null;
}

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "done">("idle");

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const err = validateEmail(email);
    setTouched(true);
    setError(err);
    if (err) {
      e.currentTarget.querySelector("input")?.focus();
      return;
    }
    setStatus("submitting");
    // Simulated request — swap for a real endpoint.
    window.setTimeout(() => setStatus("done"), 600);
  }

  return (
    <section id="newsletter" aria-labelledby="newsletter-title" className="scroll-mt-20">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-white p-6 sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-28 hidden size-72 lg:block rounded-full bg-accent-soft"
        />
        <div className="relative grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="grid size-12 place-items-center rounded-xl bg-accent text-white">
              <MailIcon width={24} height={24} />
            </span>
            <h2 id="newsletter-title" className="mt-4 font-display text-3xl font-semibold tracking-tight">
              Get exclusive deals before anyone else
            </h2>
            <p className="mt-2 max-w-md leading-relaxed text-muted">
              One email a month with new reviews, price drops and subscriber-only discounts. No spam,
              unsubscribe anytime.
            </p>
          </div>

          <div aria-live="polite">
            {status === "done" ? (
              <div className="animate-rise rounded-2xl bg-[#e3f6ee] p-6">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-full bg-good text-white">
                    <CheckIcon width={22} height={22} />
                  </span>
                  <p className="font-display text-xl font-semibold text-ink">You&rsquo;re on the list!</p>
                </div>
                <p className="mt-3 text-ink-soft">
                  We&rsquo;ve sent a confirmation to <span className="font-semibold">{email.trim()}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEmail("");
                    setTouched(false);
                    setError(null);
                    setStatus("idle");
                  }}
                  className="mt-4 rounded-md text-sm font-semibold text-good underline underline-offset-4"
                >
                  Use a different email
                </button>
              </div>
            ) : (
              <form noValidate onSubmit={onSubmit}>
                <label htmlFor="newsletter-email" className="block text-sm font-semibold text-ink">
                  Email address
                </label>
                <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                  <input
                    id="newsletter-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (touched) setError(validateEmail(e.target.value));
                    }}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? "newsletter-error" : "newsletter-hint"}
                    className={`h-12 w-full min-w-0 rounded-lg sm:flex-1 border bg-white px-4 text-base text-ink placeholder:text-muted focus:outline-none focus-visible:outline-2 ${
                      error ? "border-bad focus-visible:outline-bad" : "border-line focus:border-accent"
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="h-12 rounded-lg bg-accent px-6 font-semibold text-white transition-colors hover:bg-accent-strong disabled:opacity-70"
                  >
                    {status === "submitting" ? "Signing up…" : "Sign up"}
                  </button>
                </div>
                {error ? (
                  <p id="newsletter-error" className="mt-2 text-sm font-medium text-bad">
                    {error}
                  </p>
                ) : (
                  <p id="newsletter-hint" className="mt-2 text-sm text-muted">
                    We&rsquo;ll never share your email.
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
