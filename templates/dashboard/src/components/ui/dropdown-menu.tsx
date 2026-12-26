import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type Ref,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TriggerProps {
  ref: Ref<HTMLButtonElement>;
  id: string;
  "aria-haspopup": "menu";
  "aria-expanded": boolean;
  "aria-controls": string;
  onClick: () => void;
  onKeyDown: (e: ReactKeyboardEvent<HTMLButtonElement>) => void;
}

interface DropdownMenuProps {
  /** Render the trigger button; spread the given props onto a <button>. */
  trigger: (props: TriggerProps) => ReactNode;
  children: ReactNode;
  align?: "start" | "end";
  className?: string;
}

const ITEM_SELECTOR = '[role^="menuitem"]:not([aria-disabled="true"])';

/**
 * Accessible menu button (WAI-ARIA pattern): arrow keys, Home/End, Escape, outside click.
 * Rendered in a portal with fixed positioning so it never gets clipped by scroll containers
 * (e.g. inside a data table).
 */
export function DropdownMenu({ trigger, children, align = "end", className }: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const focusOnOpen = useRef<"first" | "last">("first");
  const id = useId();
  const menuId = `${id}-menu`;

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  // Position relative to the trigger; flip above when there isn't room below.
  useLayoutEffect(() => {
    if (!open) return;
    const t = triggerRef.current;
    const m = menuRef.current;
    if (!t || !m) return;
    const r = t.getBoundingClientRect();
    const mw = m.offsetWidth;
    const mh = m.offsetHeight;
    const gap = 6;
    let top = r.bottom + gap;
    if (top + mh > window.innerHeight - 8 && r.top - gap - mh > 8) top = r.top - gap - mh;
    let left = align === "end" ? r.right - mw : r.left;
    left = Math.max(8, Math.min(left, window.innerWidth - mw - 8));
    m.style.top = `${top}px`;
    m.style.left = `${left}px`;
    m.style.visibility = "visible";
    const items = m.querySelectorAll<HTMLElement>(ITEM_SELECTOR);
    (focusOnOpen.current === "first" ? items[0] : items[items.length - 1])?.focus();
  }, [open, align]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!menuRef.current?.contains(target) && !triggerRef.current?.contains(target)) close(false);
    };
    const onScroll = (e: Event) => {
      if (!menuRef.current?.contains(e.target as Node)) close(false);
    };
    const onResize = () => close(false);
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open, close]);

  const onMenuKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>(ITEM_SELECTOR) ?? []);
    const index = items.indexOf(document.activeElement as HTMLElement);
    const focus = (i: number) => items[(i + items.length) % items.length]?.focus();
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        focus(index + 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        focus(index - 1);
        break;
      case "Home":
        e.preventDefault();
        focus(0);
        break;
      case "End":
        e.preventDefault();
        focus(items.length - 1);
        break;
      case "Escape":
        e.preventDefault();
        close();
        break;
      case "Tab":
        close(false);
        break;
    }
  };

  return (
    <>
      {trigger({
        ref: triggerRef,
        id: `${id}-trigger`,
        "aria-haspopup": "menu",
        "aria-expanded": open,
        "aria-controls": menuId,
        onClick: () => {
          focusOnOpen.current = "first";
          if (open) close(false);
          else setOpen(true);
        },
        onKeyDown: (e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            focusOnOpen.current = e.key === "ArrowDown" ? "first" : "last";
            setOpen(true);
          }
        },
      })}
      {open &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-labelledby={`${id}-trigger`}
            onKeyDown={onMenuKeyDown}
            onClick={(e) => {
              // Return focus to the trigger only for keyboard activation (detail === 0).
              if ((e.target as HTMLElement).closest('[role^="menuitem"]')) close(e.detail === 0);
            }}
            style={{ top: 0, left: 0, visibility: "hidden" }}
            className={cn(
              "fixed z-50 min-w-44 rounded-lg border border-border bg-surface p-1 shadow-lg shadow-black/5 dark:shadow-black/40",
              className,
            )}
          >
            {children}
          </div>,
          document.body,
        )}
    </>
  );
}

export function DropdownItem({
  children,
  onSelect,
  icon,
  tone = "default",
  disabled,
  checked,
}: {
  children: ReactNode;
  onSelect: () => void;
  icon?: ReactNode;
  tone?: "default" | "danger";
  disabled?: boolean;
  /** Set to make this a radio-style item (role="menuitemradio"). */
  checked?: boolean;
}) {
  return (
    <button
      type="button"
      role={checked === undefined ? "menuitem" : "menuitemradio"}
      aria-checked={checked}
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      onClick={() => !disabled && onSelect()}
      className={cn(
        "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-sm outline-none focus-visible:outline-none aria-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
        tone === "danger"
          ? "text-danger hover:bg-danger-soft focus:bg-danger-soft"
          : "text-foreground hover:bg-surface-muted focus:bg-surface-muted [&_svg]:text-muted-foreground",
      )}
    >
      {icon}
      <span className="flex-1">{children}</span>
      {checked && <Check className="text-primary-text!" aria-hidden />}
    </button>
  );
}

export function DropdownSeparator() {
  return <div role="separator" className="-mx-1 my-1 h-px bg-border" />;
}

export function DropdownLabel({ children }: { children: ReactNode }) {
  return <div className="px-2.5 py-1.5 text-xs text-muted-foreground">{children}</div>;
}
