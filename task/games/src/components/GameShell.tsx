import { useEffect, type ReactNode } from "react";
import { Link } from "react-router";
import { ArrowLeft, Clock, Gauge, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { getGame } from "@/games/registry";
import { APP_NAME } from "./Layout";

/**
 * Consistent frame for every game page: back-to-hub link, title, meta chips,
 * optional toolbar (difficulty pickers etc.) and the game itself.
 */
export function GameShell({
  game,
  title,
  intro,
  toolbar,
  children,
  wide = false,
}: {
  game: string;
  /** Override the registry title (e.g. puzzle names). */
  title?: string;
  intro?: ReactNode;
  toolbar?: ReactNode;
  children: ReactNode;
  wide?: boolean;
}) {
  const meta = getGame(game);
  const heading = title ?? meta.title;
  const Icon = meta.icon;

  useEffect(() => {
    document.title = `${heading} · ${APP_NAME}`;
  }, [heading]);

  return (
    <div className={cn("mx-auto w-full px-4 pb-12 pt-5 sm:px-6", wide ? "max-w-6xl" : "max-w-4xl")}>
      <Link
        to="/"
        className="mb-4 inline-flex items-center gap-1.5 rounded-xl py-1 pr-2 text-sm font-bold text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> All games
      </Link>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-line shadow-pop-sm", meta.accent)}>
            <Icon className="size-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold leading-tight sm:text-3xl">{heading}</h1>
            <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-ink-soft">
              <span className="inline-flex items-center gap-1"><Sparkles className="size-3.5" aria-hidden="true" />{meta.skill}</span>
              <span className="inline-flex items-center gap-1"><Gauge className="size-3.5" aria-hidden="true" />{meta.difficulty}</span>
              <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden="true" />~{meta.minutes} min</span>
            </p>
          </div>
        </div>
        {toolbar && <div className="flex flex-wrap items-center gap-2">{toolbar}</div>}
      </div>
      {intro && <p className="mb-5 max-w-2xl text-ink-soft">{intro}</p>}
      {children}
    </div>
  );
}
