import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-2xl border-2 border-line font-display font-semibold transition-[transform,box-shadow,background-color] duration-150 disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-[1.1em] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-grape text-white shadow-pop-sm hover:-translate-y-0.5 hover:shadow-pop active:translate-y-0 active:shadow-none",
        secondary:
          "bg-surface text-ink shadow-pop-sm hover:-translate-y-0.5 hover:shadow-pop active:translate-y-0 active:shadow-none",
        sun: "bg-sun text-ink shadow-pop-sm hover:-translate-y-0.5 hover:shadow-pop active:translate-y-0 active:shadow-none",
        ghost: "border-transparent bg-transparent text-ink hover:bg-ink/5",
        danger:
          "bg-danger-soft text-danger shadow-pop-sm hover:-translate-y-0.5 hover:shadow-pop active:translate-y-0 active:shadow-none",
      },
      size: {
        sm: "h-9 px-3 text-sm",
        md: "h-11 px-4 text-base",
        lg: "h-13 px-6 text-lg",
        icon: "size-11 p-0",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);
