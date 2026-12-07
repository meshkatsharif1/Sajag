"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils/cn";

const StaggerAnimateContext = createContext(false);

function useBelowFoldMotion(
  ref: React.RefObject<HTMLDivElement | null>,
): boolean {
  const [shouldAnimate, setShouldAnimate] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const el = ref.current;
    if (!el) return;
    // Only enable entrance opacity animation for sections below the initial fold
    // so above-the-fold content never flashes invisible after hydration.
    if (el.getBoundingClientRect().top >= window.innerHeight) {
      setShouldAnimate(true);
    }
  }, [ref]);

  return shouldAnimate;
}

export function FadeInSection({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldAnimate = useBelowFoldMotion(ref);

  if (!shouldAnimate) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.28, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const shouldAnimate = useBelowFoldMotion(ref);

  if (!shouldAnimate) {
    return (
      <StaggerAnimateContext.Provider value={false}>
        <div ref={ref} className={className}>
          {children}
        </div>
      </StaggerAnimateContext.Provider>
    );
  }

  return (
    <StaggerAnimateContext.Provider value={true}>
      <motion.div
        ref={ref}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.08 }}
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: 0.06,
            },
          },
        }}
        className={className}
      >
        {children}
      </motion.div>
    </StaggerAnimateContext.Provider>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const shouldAnimate = useContext(StaggerAnimateContext);

  if (!shouldAnimate) {
    return <div className={cn("h-full", className)}>{children}</div>;
  }

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      className={cn("h-full", className)}
    >
      {children}
    </motion.div>
  );
}
