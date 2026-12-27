import { Moon, Plus, Sun } from "lucide-react";
import { CURRENCY_CODES } from "../lib/money";
import type { CurrencyCode } from "../lib/types";
import type { Theme } from "../hooks/useTheme";
import { Button, IconButton } from "./ui/Button";

interface AppHeaderProps {
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  theme: Theme;
  onToggleTheme: () => void;
  onAdd: () => void;
}

function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
      <rect width="32" height="32" rx="9" fill="var(--accent)" />
      <path
        d="M10 22.5V9.5M10 16l8-6.5M13.4 13.3l6.1 9.2"
        fill="none"
        stroke="var(--accent-ink)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="22.5" cy="11" r="2.4" fill="var(--accent-ink)" opacity="0.7" />
    </svg>
  );
}

export function AppHeader({ currency, onCurrencyChange, theme, onToggleTheme, onAdd }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-page/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <a href={import.meta.env.BASE_URL} className="flex items-center gap-2.5 rounded-lg">
          <Logo />
          <span className="leading-tight">
            <span className="block text-[15px] font-semibold tracking-tight">Kosha</span>
            <span className="hidden text-xs text-muted sm:block">Personal finance</span>
          </span>
        </a>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <label htmlFor="display-currency" className="sr-only">
            Display currency
          </label>
          <select
            id="display-currency"
            className="field-control h-9 min-h-0 w-[5.5rem] py-1"
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
            title="Display currency"
          >
            {CURRENCY_CODES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
          <IconButton
            label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            onClick={onToggleTheme}
          >
            {theme === "dark" ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
          </IconButton>
          <Button variant="primary" icon={<Plus size={18} aria-hidden />} onClick={onAdd} className="max-sm:w-10 max-sm:px-0" aria-label="Add transaction">
            <span className="max-sm:sr-only">Add transaction</span>
          </Button>
        </div>
      </div>
    </header>
  );
}

