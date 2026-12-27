import { useEffect } from "react";
import { Link } from "react-router";
import { Home, Ghost } from "lucide-react";
import { GAMES } from "@/games/registry";
import { APP_NAME } from "./Layout";
import { buttonVariants } from "./ui/button-variants";

export default function NotFound() {
  useEffect(() => {
    document.title = `Page not found · ${APP_NAME}`;
  }, []);
  const picks = GAMES.slice(0, 3);
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center sm:py-24">
      <span className="mx-auto mb-6 grid size-20 rotate-6 place-items-center rounded-3xl border-2 border-line bg-coral-soft shadow-pop">
        <Ghost className="size-10" aria-hidden="true" />
      </span>
      <p className="font-display text-sm font-bold uppercase tracking-widest text-ink-soft">Error 404</p>
      <h1 className="mt-1 text-4xl font-bold">This level doesn&apos;t exist</h1>
      <p className="mt-3 text-ink-soft">
        The page you were looking for has moved or was never here. Pick a game instead?
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to="/" className={buttonVariants({ variant: "primary" })}>
          <Home aria-hidden="true" /> Back to all games
        </Link>
        {picks.map((g) => (
          <Link key={g.path} to={`/${g.path}`} className={buttonVariants({ variant: "secondary" })}>
            {g.title}
          </Link>
        ))}
      </div>
    </div>
  );
}
