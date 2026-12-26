import { NavLink } from "react-router";
import { navSections } from "@/config/nav";
import { cn } from "@/lib/utils";

/** Nav list rendered from src/config/nav.ts. Shared by the desktop sidebar and mobile drawer. */
export function SidebarNav({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Main" className="flex flex-col gap-6">
      {navSections.map((section, i) => (
        <div key={section.title ?? i}>
          {section.title &&
            (collapsed ? (
              <div className="mx-3 mb-2 h-px bg-border" aria-hidden />
            ) : (
              <p className="mb-1.5 px-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {section.title}
              </p>
            ))}
          <ul className="grid gap-0.5">
            {section.items.map(({ to, label, icon: Icon, matchNested = true }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={!matchNested}
                  onClick={onNavigate}
                  title={collapsed ? label : undefined}
                  className={({ isActive }) =>
                    cn(
                      "group flex h-9 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                      collapsed && "justify-center px-0",
                      isActive
                        ? "bg-primary-soft text-primary-text"
                        : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                    )
                  }
                >
                  <Icon className="size-[18px] shrink-0" aria-hidden />
                  <span className={cn(collapsed && "sr-only")}>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
