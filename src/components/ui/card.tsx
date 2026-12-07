import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

const cardVariants = cva(
  "rounded-xl border text-foreground transition-all duration-200",
  {
    variants: {
      variant: {
        default: "border-border-muted bg-surface shadow-xs",
        elevated:
          "border-border bg-[var(--surface-elevated)] shadow-[var(--shadow-elevated)]",
        muted: "border-border-muted bg-surface-muted",
        inset: "border-border bg-surface-muted/70",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface CardProps
  extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof cardVariants> {
  interactive?: boolean;
}

export function Card({
  className,
  variant,
  interactive = false,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        cardVariants({ variant }),
        interactive &&
          "hover:-translate-y-0.5 hover:border-secondary/40 hover:shadow-md",
        className,
      )}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex flex-col gap-1.5 p-5 sm:p-6", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("p-5 sm:p-6 [&:not(:first-child)]:pt-0", className)}
      {...props}
    />
  );
}
