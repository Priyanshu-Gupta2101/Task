import { LogOut, Menu, Monitor, Moon, PanelLeft, Search, Settings, Sun } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { useTheme, type ThemePreference } from "@/app/theme/theme-context";
import { Avatar } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownItem,
  DropdownLabel,
  DropdownMenu,
  DropdownSeparator,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/features/auth/auth-context";

interface TopbarProps {
  onOpenMobileNav: () => void;
  onToggleSidebar: () => void;
  sidebarCollapsed: boolean;
}

export function Topbar({ onOpenMobileNav, onToggleSidebar, sidebarCollapsed }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-surface/85 px-3 backdrop-blur-md sm:gap-3 sm:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={onOpenMobileNav}
        aria-label="Open navigation"
      >
        <Menu aria-hidden />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="max-lg:hidden"
        onClick={onToggleSidebar}
        aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        aria-pressed={!sidebarCollapsed}
      >
        <PanelLeft aria-hidden />
      </Button>
      <GlobalSearch />
      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <ThemeMenu />
        <UserMenu />
      </div>
    </header>
  );
}

/** Searches users for now — point it at a global search endpoint when you have one. */
function GlobalSearch() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = value.trim();
    navigate(q ? `/users?q=${encodeURIComponent(q)}` : "/users");
    setValue("");
    inputRef.current?.blur();
  };

  return (
    <form role="search" onSubmit={onSubmit} className="relative min-w-0 flex-1 sm:max-w-sm">
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search…"
        aria-label="Search users"
        className="h-9 w-full rounded-lg border border-transparent bg-surface-muted pr-12 pl-9 text-sm placeholder:text-muted-foreground hover:border-border focus-visible:border-brand focus-visible:bg-surface focus-visible:ring-3 focus-visible:ring-brand/20 focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      <kbd className="pointer-events-none absolute top-1/2 right-2 hidden -translate-y-1/2 rounded border border-border bg-surface px-1.5 font-sans text-[11px] text-muted-foreground sm:block">
        ⌘K
      </kbd>
    </form>
  );
}

const THEME_OPTIONS: Array<{ value: ThemePreference; label: string; icon: typeof Sun }> = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

function ThemeMenu() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const Current = resolvedTheme === "dark" ? Moon : Sun;
  return (
    <DropdownMenu
      trigger={(props) => (
        <Button {...props} variant="ghost" size="icon" aria-label={`Theme: ${theme}`}>
          <Current aria-hidden />
        </Button>
      )}
    >
      {THEME_OPTIONS.map(({ value, label, icon: Icon }) => (
        <DropdownItem
          key={value}
          icon={<Icon aria-hidden />}
          checked={theme === value}
          onSelect={() => setTheme(value)}
        >
          {label}
        </DropdownItem>
      ))}
    </DropdownMenu>
  );
}

function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  return (
    <DropdownMenu
      className="min-w-56"
      trigger={(props) => (
        <button
          {...props}
          type="button"
          aria-label={`Account menu for ${user.name}`}
          className="flex items-center gap-2 rounded-full p-0.5 transition-colors hover:bg-surface-muted sm:rounded-lg sm:py-1 sm:pr-2 sm:pl-1"
        >
          <Avatar name={user.name} />
          <span className="hidden max-w-32 truncate text-sm font-medium md:block">{user.name}</span>
        </button>
      )}
    >
      <DropdownLabel>
        <span className="block font-medium text-foreground">{user.name}</span>
        <span className="block truncate">{user.email}</span>
      </DropdownLabel>
      <DropdownSeparator />
      <DropdownItem icon={<Settings aria-hidden />} onSelect={() => navigate("/settings")}>
        Settings
      </DropdownItem>
      <DropdownItem
        icon={<LogOut aria-hidden />}
        onSelect={() => {
          logout();
          navigate("/login", { replace: true });
        }}
      >
        Log out
      </DropdownItem>
    </DropdownMenu>
  );
}
