import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Outlet, useLocation, useNavigation } from "react-router";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { storageKeys } from "@/config/site";
import { isMockApi } from "@/lib/api";
import { cn } from "@/lib/utils";
import { SidebarNav } from "./SidebarNav";
import { Topbar } from "./Topbar";

function readCollapsed() {
  try {
    return localStorage.getItem(storageKeys.sidebar) === "1";
  } catch {
    return false;
  }
}

/** Authenticated layout: collapsible sidebar (drawer on mobile) + top bar + page outlet. */
export function AppShell() {
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const navigation = useNavigation();

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem(storageKeys.sidebar, next ? "1" : "0");
  };

  // Scroll to top on page change.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-surface px-3 py-2 text-sm font-medium shadow focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>

      {/* Route transition indicator (lazy page chunks) */}
      {navigation.state === "loading" && (
        <div
          role="progressbar"
          aria-label="Loading page"
          className="fixed inset-x-0 top-0 z-50 h-0.5 animate-pulse bg-brand"
        />
      )}

      {/* Desktop sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-border bg-surface transition-[width] duration-200 lg:flex",
          collapsed ? "w-[68px]" : "w-64",
        )}
      >
        <div className={cn("flex h-16 items-center px-4", collapsed && "justify-center px-0")}>
          <Logo showName={!collapsed} />
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">
          <SidebarNav collapsed={collapsed} />
        </div>
        {isMockApi && !collapsed && (
          <p className="m-3 rounded-lg bg-surface-muted px-3 py-2 text-xs text-muted-foreground">
            Demo data · mock API
          </p>
        )}
      </aside>

      <MobileDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div
        className={cn("transition-[padding] duration-200", collapsed ? "lg:pl-[68px]" : "lg:pl-64")}
      >
        <Topbar
          onOpenMobileNav={() => setMobileOpen(true)}
          onToggleSidebar={toggleCollapsed}
          sidebarCollapsed={collapsed}
        />
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto max-w-7xl px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8"
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}

/** Mobile navigation drawer built on <dialog> (focus trap + Escape for free). */
function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  // Close if the viewport grows past the breakpoint while open.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mq.matches && onClose();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      aria-label="Navigation"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-0 h-dvh max-h-none w-72 max-w-[85vw] border-r border-border bg-surface p-0 text-foreground backdrop:bg-overlay open:flex open:flex-col lg:hidden"
    >
      <div className="flex h-16 items-center justify-between px-4">
        <Logo />
        <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close navigation">
          <X aria-hidden />
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <SidebarNav onNavigate={onClose} />
      </div>
    </dialog>
  );
}
