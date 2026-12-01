"use client";

import { useEffect, useRef } from "react";

/** Keep native scrolling inside three identical copies of the portrait row. */
export function useContinuousCarousel(memberCount: number) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    const copy = copyRef.current;
    if (!viewport || !copy) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let span = 0;
    let position = 0;
    let written = 0;
    let previousTime = 0;
    let frame = 0;
    let hovered = false;

    const write = (next: number) => {
      position = next;
      viewport.scrollLeft = next;
      written = viewport.scrollLeft;
    };
    const measure = () => {
      const previousSpan = span;
      span = copy.getBoundingClientRect().width;
      write(
        reduced.matches
          ? 0
          : previousSpan
            ? (position / previousSpan) * span
            : span
      );
      const focused = document.activeElement;
      if (
        focused instanceof HTMLElement &&
        viewport.contains(focused) &&
        focused !== viewport
      ) {
        const portrait = focused.getBoundingClientRect();
        const bounds = viewport.getBoundingClientRect();
        if (portrait.left < bounds.left)
          write(viewport.scrollLeft + portrait.left - bounds.left);
        else if (portrait.right > bounds.right)
          write(viewport.scrollLeft + portrait.right - bounds.right);
      }
    };
    const focusedPortrait = () =>
      viewport.contains(document.activeElement) &&
      document.activeElement !== viewport;
    const normalize = (next: number) => {
      if (!span || reduced.matches || focusedPortrait()) return next;
      while (next < span / 2) next += span;
      while (next >= span * 1.5) next -= span;
      return next;
    };
    const onScroll = () => {
      const current = viewport.scrollLeft;
      if (Math.abs(current - written) > 1) write(normalize(current));
    };
    const tick = (time: number) => {
      const elapsed = previousTime ? Math.min(time - previousTime, 50) : 0;
      previousTime = time;
      if (!reduced.matches && !hovered && !viewport.matches(":focus-within")) {
        write(normalize(position + (elapsed * span) / (memberCount * 3500)));
      }
      frame = requestAnimationFrame(tick);
    };
    const enter = () => {
      hovered = true;
    };
    const leave = () => {
      hovered = false;
    };
    const resize = new ResizeObserver(measure);
    resize.observe(copy);
    reduced.addEventListener("change", measure);
    viewport.addEventListener("scroll", onScroll, { passive: true });
    viewport.addEventListener("pointerenter", enter);
    viewport.addEventListener("pointerleave", leave);
    measure();
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      reduced.removeEventListener("change", measure);
      viewport.removeEventListener("scroll", onScroll);
      viewport.removeEventListener("pointerenter", enter);
      viewport.removeEventListener("pointerleave", leave);
    };
  }, [memberCount]);
  return { viewportRef, copyRef };
}
