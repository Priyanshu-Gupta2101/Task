import { Link, Outlet, ScrollRestoration } from "react-router";
import { ArrowLeft } from "lucide-react";
import { LogoMark } from "./Logo";

export const APP_NAME = "Pocket Playroom";

export function Layout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-xl bg-ink px-4 py-2 font-bold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>
      <header className="border-b-2 border-line bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75 sticky top-0 z-40">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-2.5 rounded-xl">
            <LogoMark className="size-9 shrink-0" />
            <span className="truncate font-display text-xl font-bold tracking-tight">{APP_NAME}</span>
          </Link>
          <nav aria-label="Site" className="flex shrink-0 items-center gap-1 text-sm font-bold sm:gap-2">
            <a href="/task/" className="inline-flex items-center gap-1 rounded-xl px-2 py-2 hover:bg-ink/5 sm:px-3">
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span>
                All<span className="hidden sm:inline"> projects</span>
              </span>
            </a>
            <a href="/" className="rounded-xl border-2 border-line bg-surface px-3 py-1.5 shadow-pop-sm hover:-translate-y-0.5 hover:shadow-pop transition-transform">
              Portfolio
            </a>
          </nav>
        </div>
      </header>
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t-2 border-line/10 px-4 py-6 text-center text-sm text-ink-soft">
        {APP_NAME} · a React + TypeScript showcase. Everything runs in your browser.
      </footer>
      <ScrollRestoration />
    </div>
  );
}
