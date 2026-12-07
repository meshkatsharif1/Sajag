import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

const alertVariants = cva(
  "flex items-start gap-3 rounded-lg border p-3.5 text-sm leading-relaxed",
  {
    variants: {
      variant: {
        info: "border-[var(--info-border)] bg-[var(--info-bg)] text-[var(--info-text)]",
        warning:
          "border-[var(--warning-border)] bg-[var(--warning-bg)] text-[var(--warning-text)]",
        danger:
          "border-[var(--danger-soft-border)] bg-[var(--danger-bg)] text-[var(--danger-text)]",
        success:
          "border-[var(--success-border)] bg-[var(--success-bg)] text-[var(--success-text)]",
        neutral: "border-border bg-surface-muted text-text-secondary",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface AlertProps
  extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof alertVariants> {}

export function Alert({ className, variant, ...props }: AlertProps) {
  return (
    <div className={cn(alertVariants({ variant }), className)} {...props} />
  );
}
