"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "./primitives";

/**
 * Horizontally scrollable wrapper for wide tables. When the content overflows it shows
 * edge fades (left/right, hidden once that edge is reached) and a small swipe hint, so
 * players on phones can tell there are more columns. Without overflow it renders as a
 * plain block and looks identical to an unwrapped table.
 */
export function ScrollTable({
  children,
  label,
  className,
  scrollClassName,
  fadeFrom = "from-ink-850",
  hintClassName,
}: {
  children: ReactNode;
  /** Accessible name for the scroll region (Danish). */
  label: string;
  className?: string;
  /** Extra classes for the scrolling element itself. */
  scrollClassName?: string;
  /** Tailwind `from-*` colour matching the background behind the table. */
  fadeFrom?: string;
  hintClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(true);

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setOverflow(max > 1);
    setAtStart(el.scrollLeft <= 1);
    setAtEnd(el.scrollLeft >= max - 1);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    let ro: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measure);
      ro.observe(el);
      if (el.firstElementChild) ro.observe(el.firstElementChild);
    } else {
      window.addEventListener("resize", measure);
    }
    return () => {
      el.removeEventListener("scroll", measure);
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  return (
    <div className={className}>
      <div className="relative">
        <div
          ref={ref}
          className={cx("focus-ring overflow-x-auto overscroll-x-contain", scrollClassName)}
          tabIndex={overflow ? 0 : -1}
          role="region"
          aria-label={label}
        >
          {children}
        </div>
        {overflow && (
          <>
            <div
              aria-hidden
              className={cx(
                "pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-r to-transparent transition-opacity duration-200",
                fadeFrom,
                atStart ? "opacity-0" : "opacity-100",
              )}
            />
            <div
              aria-hidden
              className={cx(
                "pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l to-transparent transition-opacity duration-200",
                fadeFrom,
                atEnd ? "opacity-0" : "opacity-100",
              )}
            />
          </>
        )}
      </div>
      {overflow && (
        <div
          aria-hidden
          className={cx(
            "mt-1 text-right font-mono text-[10.5px] tracking-wide transition-opacity duration-200",
            atEnd ? "opacity-0" : "opacity-100",
            hintClassName,
          )}
        >
          Swipe for flere kolonner →
        </div>
      )}
    </div>
  );
}
