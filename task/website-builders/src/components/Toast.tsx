import { CloseIcon, ExternalIcon } from "./Icons";

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

/** Polite live region; always rendered so screen readers pick up changes. */
export default function Toast({ message, onDismiss }: ToastProps) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4"
    >
      {message && (
        <div
          role="status"
          className="animate-rise pointer-events-auto flex max-w-md items-start gap-3 rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-xl"
        >
          <ExternalIcon width={18} height={18} className="mt-0.5 shrink-0 text-[#9fb2ff]" />
          <p className="flex-1">{message}</p>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            className="-m-1 grid size-7 shrink-0 place-items-center rounded-md text-white/70 hover:bg-white/10 hover:text-white"
          >
            <CloseIcon width={16} height={16} />
          </button>
        </div>
      )}
    </div>
  );
}
