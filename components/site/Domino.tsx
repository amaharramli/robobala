"use client";

import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Domino cascade reveal.
 *
 * The group element gets `data-domino="on"` once it scrolls into view (IntersectionObserver,
 * threshold 0.12, rootMargin "0px 0px -40px 0px", once). Every `.domino-item` inside then
 * transitions in with `transition-delay: calc(var(--domino-index) * 110ms)` — see globals.css.
 *
 * `replayKey`: when it changes after the first reveal (e.g. a filter tab), the group is reset
 * without transitions and replayed, so no card can stay stuck at opacity 0.
 * `enabled`: hold the reveal back (e.g. while the intro animation covers the page).
 */
export function useDominoReveal<T extends HTMLElement = HTMLElement>({
  replayKey,
  enabled = true,
}: { replayKey?: unknown; enabled?: boolean } = {}) {
  const ref = useRef<T>(null);
  const revealed = useRef(false);
  const firstKey = useRef(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || revealed.current) return;

    const reveal = () => {
      revealed.current = true;
      el.dataset.domino = "on";
    };

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof IntersectionObserver === "undefined") {
      reveal();
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          // Tall groups (e.g. stacked cards on a phone) can never reach 12% — accept a quarter screen.
          if (entry.intersectionRatio >= 0.12 || entry.intersectionRect.height >= window.innerHeight * 0.25) {
            reveal();
            io.disconnect();
            return;
          }
        }
      },
      { threshold: [0, 0.05, 0.12], rootMargin: "0px 0px -40px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [enabled]);

  // Replay — runs before paint so the new set of cards never flashes in its final state.
  useIsoLayoutEffect(() => {
    if (firstKey.current) {
      firstKey.current = false;
      return;
    }
    const el = ref.current;
    if (!el || !revealed.current) return;
    el.dataset.domino = "reset"; // hidden state, transitions disabled
    void el.offsetWidth; // flush styles so the next change animates from the hidden state
    el.dataset.domino = "on";
  }, [replayKey]);

  return ref;
}

type PolyProps = {
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  id?: string;
};

export function DominoGrid({
  as: Tag = "div",
  replayKey,
  enabled = true,
  children,
  ...rest
}: PolyProps & { replayKey?: unknown; enabled?: boolean }) {
  const ref = useDominoReveal<HTMLElement>({ replayKey, enabled });
  return (
    <Tag ref={ref} {...rest}>
      {children}
    </Tag>
  );
}

export function DominoItem({
  as: Tag = "div",
  index,
  className = "",
  style,
  children,
  ...rest
}: PolyProps & { index: number }) {
  return (
    <Tag
      className={`domino-item ${className}`}
      style={{ ...style, ["--domino-index" as string]: index } as CSSProperties}
      {...rest}
    >
      {children}
    </Tag>
  );
}
