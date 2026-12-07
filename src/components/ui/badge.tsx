import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold tracking-tight",
  {
    variants: {
      variant: {
        default: "border-border bg-surface-muted text-foreground",
        primary: "border-primary bg-primary text-primary-foreground",
        secondary: "border-secondary bg-secondary text-secondary-foreground",
        scam: "border-[var(--verdict-scam-border)] bg-[var(--verdict-scam-bg)] text-[var(--verdict-scam-text)]",
        suspicious:
          "border-[var(--verdict-suspicious-border)] bg-[var(--verdict-suspicious-bg)] text-[var(--verdict-suspicious-text)]",
        clear:
          "border-[var(--verdict-clear-border)] bg-[var(--verdict-clear-bg)] text-[var(--verdict-clear-text)]",
        unknown:
          "border-dashed border-[var(--verdict-unknown-border)] bg-[var(--verdict-unknown-bg)] text-[var(--verdict-unknown-text)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
