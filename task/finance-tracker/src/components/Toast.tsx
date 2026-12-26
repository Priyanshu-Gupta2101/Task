import { X } from "lucide-react";
import { useEffect } from "react";

export interface ToastMessage {
  id: number;
  text: string;
  action?: { label: string; run: () => void };
}

/** Polite live region; the region itself is always mounted so screen readers pick up changes. */
export function Toast({ toast, onDismiss }: { toast: ToastMessage | null; onDismiss: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, toast.action ? 7000 : 4000);
    return () => window.clearTimeout(timer);
  }, [toast, onDismiss]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4"
    >
      {toast && (
        <div
          key={toast.id}
          className="toast-in pointer-events-auto flex max-w-md items-center gap-3 rounded-xl bg-ink py-2.5 pr-2 pl-4 text-sm text-page shadow-card"
        >
          <span className="min-w-0 flex-1">{toast.text}</span>
          {toast.action && (
            <button
              type="button"
              className="cursor-pointer rounded-md px-2 py-1 font-semibold underline-offset-2 hover:underline"
              onClick={() => {
                toast.action?.run();
                onDismiss();
              }}
            >
              {toast.action.label}
            </button>
          )}
          <button
            type="button"
            aria-label="Dismiss notification"
            className="grid size-7 cursor-pointer place-items-center rounded-md opacity-80 hover:opacity-100"
            onClick={onDismiss}
          >
            <X size={15} aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}
