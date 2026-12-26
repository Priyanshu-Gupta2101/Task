import { useEffect } from "react";
import { Link } from "react-router";
import { ArrowRight, Clock, Gauge, PencilRuler, Sparkles } from "lucide-react";
import { GAMES } from "@/games/registry";
import { APP_NAME } from "@/components/Layout";
import { cn } from "@/lib/utils";

export default function Home() {
  useEffect(() => {
    document.title = `${APP_NAME} · bite-sized brain games`;
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pt-12">
      <section aria-labelledby="hub-title" className="mb-10 grid items-center gap-6 md:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="chip mb-4 bg-sun">
            <Sparkles className="size-4" aria-hidden="true" /> {GAMES.length} games · no sign-up
          </p>
          <h1 id="hub-title" className="text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            Bite-sized games for a{" "}
            <span className="relative whitespace-nowrap">
              <span className="relative z-10">curious brain</span>
              <span aria-hidden="true" className="absolute inset-x-0 bottom-1 -z-0 h-3 rounded-full bg-coral/60 sm:h-4" />
            </span>
            .
          </h1>
          <p className="mt-4 max-w-xl text-lg text-ink-soft">
            Quick rounds that each train one skill, from memory and focus to typing speed and spatial planning.
            Every game works with a mouse, a keyboard or a fingertip.
          </p>
        </div>
        <div aria-hidden="true" className="relative hidden h-56 md:block">
          {GAMES.slice(0, 6).map((g, i) => {
            const Icon = g.icon;
            const pos = [
              "left-[8%] top-[6%] -rotate-6",
              "left-[40%] top-0 rotate-3",
              "left-[72%] top-[10%] -rotate-3",
              "left-[18%] top-[52%] rotate-6",
              "left-[50%] top-[46%] -rotate-2",
              "left-[78%] top-[58%] rotate-12",
            ][i];
            return (
              <span key={g.path} className={cn("absolute grid size-20 place-items-center rounded-3xl border-2 border-line shadow-pop", g.accent, pos)}>
                <Icon className="size-9" />
              </span>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="games-title">
        <h2 id="games-title" className="sr-only">All games</h2>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {GAMES.map((g) => {
            const Icon = g.icon;
            return (
              <li key={g.path}>
                <Link
                  to={`/${g.path}`}
                  className="group panel flex h-full flex-col p-5 transition-[transform,box-shadow] duration-150 hover:-translate-y-1 hover:shadow-pop-lg focus-visible:-translate-y-1"
                >
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <span className={cn("grid size-14 place-items-center rounded-2xl border-2 border-line", g.accent)}>
                      <Icon className="size-7" aria-hidden="true" />
                    </span>
                    <span className="chip bg-paper text-xs">
                      <Gauge className="size-3.5" aria-hidden="true" />
                      {g.difficulty}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold">{g.title}</h3>
                  <p className="mt-1.5 flex-1 text-ink-soft">{g.description}</p>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t-2 border-dashed border-line/15 pt-3 text-sm font-bold">
                    <span className="flex flex-wrap gap-x-3 gap-y-1">
                      <span className="inline-flex items-center gap-1"><Sparkles className="size-3.5" aria-hidden="true" />{g.skill}</span>
                      <span className="inline-flex items-center gap-1 text-ink-soft"><Clock className="size-3.5" aria-hidden="true" />~{g.minutes} min</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-grape">
                      Play <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="panel mt-10 flex flex-col items-start gap-4 bg-grape-soft p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-line bg-surface">
            <PencilRuler className="size-6" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-xl font-bold">Make your own Spot the Difference</h2>
            <p className="text-ink-soft">Upload two pictures, mark the changes, and play your puzzle right away.</p>
          </div>
        </div>
        <Link to="/diff/create" className="inline-flex h-11 items-center gap-2 rounded-2xl border-2 border-line bg-surface px-4 font-display font-semibold shadow-pop-sm transition-transform hover:-translate-y-0.5 hover:shadow-pop">
          Open the editor <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
