import { useEffect, useRef, useState } from "react";
import Logo from "./Logo";
import SearchField from "./SearchField";
import { CloseIcon, MenuIcon } from "./Icons";

const NAV = [
  { href: "#reviews", label: "Reviews" },
  { href: "#compare", label: "Compare" },
  { href: "#methodology", label: "How we score" },
  { href: "#deals", label: "Deals" },
];

interface HeaderProps {
  query: string;
  onQueryChange: (q: string) => void;
}

function scrollToResults() {
  document.getElementById("reviews")?.scrollIntoView({ block: "start" });
}

export default function Header({ query, onQueryChange }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.matchMedia("(min-width: 64rem)").matches) setOpen(false);
    };
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!panelRef.current?.contains(target) && !toggleRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="container-page flex h-16 items-center gap-4">
        <Logo />

        <nav aria-label="Primary" className="ml-6 hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="rounded-md px-3 py-2 text-[15px] font-medium text-ink-soft transition-colors hover:bg-accent-soft hover:text-accent-strong"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <SearchField
          id="search-desktop"
          value={query}
          onChange={onQueryChange}
          onSubmit={scrollToResults}
          className="ml-auto hidden w-72 md:block xl:w-80"
        />

        <button
          ref={toggleRef}
          type="button"
          className="ml-auto grid size-11 place-items-center rounded-lg text-ink hover:bg-paper md:ml-0 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <CloseIcon width={24} height={24} /> : <MenuIcon width={24} height={24} />}
        </button>
      </div>

      <div
        id="mobile-nav"
        ref={panelRef}
        hidden={!open}
        className="border-t border-line bg-white shadow-lg lg:hidden"
      >
        <div className="container-page space-y-4 py-4">
          <SearchField
            id="search-mobile"
            value={query}
            onChange={onQueryChange}
            onSubmit={() => {
              setOpen(false);
              scrollToResults();
            }}
            className="md:hidden"
          />
          <nav aria-label="Mobile">
            <ul className="grid gap-1">
              {NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-3 text-base font-medium text-ink hover:bg-accent-soft hover:text-accent-strong"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
}
