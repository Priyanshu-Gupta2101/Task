import { useId } from "react";

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  hideLabel?: boolean;
  size?: "sm" | "md";
  className?: string;
}

/** A radio group styled as a segmented control — arrow keys work natively. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  hideLabel = true,
  size = "md",
  className = "",
}: SegmentedProps<T>) {
  const name = useId();
  return (
    <fieldset className={className}>
      <legend className={hideLabel ? "sr-only" : "mb-1.5 text-sm font-medium"}>{label}</legend>
      <div className="inline-flex w-full rounded-lg border border-line-strong bg-surface-2 p-0.5">
        {options.map((option) => (
          <label
            key={option.value}
            className={`relative flex flex-1 cursor-pointer items-center justify-center rounded-md px-3 font-medium whitespace-nowrap transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-[var(--focus)] ${
              size === "sm" ? "h-7 text-xs" : "h-9 text-sm"
            } ${
              option.value === value
                ? "bg-surface text-ink shadow-[0_1px_2px_rgb(0_0_0/0.12)]"
                : "text-ink-2 hover:text-ink"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
