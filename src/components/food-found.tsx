"use client";

import {
  type Food,
  FOOD_LABELS,
  FOUND_ART,
  FOUND_ASSETS,
  FOUND_STAGE,
  SHINE_STREAKS,
} from "@/constants/food-tray";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import "./food-found.css";

/** Star 10, 11 and 12 twinkle a beat apart. */
const STAR_DELAYS = [0, -0.13, 0.13];

/**
 * The sparkle round a found dish (Figma BAOZI FOUND, on a 4.5s loop): three
 * stars pop in and twinkle, and five shine streaks shoot out from under the
 * rim. It fills its parent, the dish's box; `stars` are their top-left
 * corners as shares of it. Lengths are in --u, one Figma px.
 */
const FoundSparkles = ({ stars }: { stars: [number, number][] }) => (
  <span className="found-sparkles" aria-hidden="true">
    {SHINE_STREAKS.map((streak) => {
      const rad = (streak.angle * Math.PI) / 180;
      return (
        <span
          key={streak.angle}
          className="found-streak"
          style={
            {
              left: `${50 + streak.reach * 50 * Math.cos(rad)}%`,
              top: `${50 + streak.reach * 50 * Math.sin(rad)}%`,
              rotate: `${streak.angle}deg`,
              "--w": streak.w,
              "--h": streak.h,
              "--travel": streak.travel,
              "--at": `${streak.at}s`,
            } as CSSProperties
          }
        >
          <span />
        </span>
      );
    })}
    {stars.map(([x, y], i) => (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        key={i}
        src={`${FOUND_ASSETS}/star.svg`}
        alt=""
        className="found-star"
        style={
          {
            left: `${x * 100}%`,
            top: `${y * 100}%`,
            "--delay": `${STAR_DELAYS[i]}s`,
          } as CSSProperties
        }
      />
    ))}
  </span>
);

/** Figma px on the stage, as CSS. */
const u = (n: number) => `calc(${n} * var(--u))`;

/**
 * "You found some Baozi!": the food just found, big in the middle of the
 * screen over a soft blue glow, until the visitor clicks (or presses a key).
 * Then `onDismiss` gets the art, which the tray flies in from, and the glow
 * fades; `onClosed` follows once it's gone.
 */
export const FoodFound = ({
  food,
  onDismiss,
  onClosed,
}: {
  food: Food;
  onDismiss: (art: HTMLElement | null) => void;
  onClosed: () => void;
}) => {
  const found = FOUND_ART[food];
  const art = useRef<HTMLImageElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [closing, setClosing] = useState(false);

  // Kept in refs so the effect below runs once for the whole time it's up.
  const dismissNow = useRef(onDismiss);
  const closedNow = useRef(onClosed);
  useEffect(() => {
    dismissNow.current = onDismiss;
    closedNow.current = onClosed;
  }, [onDismiss, onClosed]);
  const closingNow = useRef(false);
  const dismiss = useRef(() => {
    if (closingNow.current) return;
    closingNow.current = true;
    setClosing(true);
    dismissNow.current(art.current);
    setTimeout(() => closedNow.current(), 320);
  });

  // Focus, keys and the scroll lock, like the enlarged tray.
  useEffect(() => {
    const before = document.activeElement;
    button.current?.focus({ preventScroll: true });

    const html = document.documentElement;
    const overflow = html.style.overflow;
    const paddingRight = html.style.paddingRight;
    const gutter = window.innerWidth - html.clientWidth;
    html.style.overflow = "hidden";
    if (gutter > 0) html.style.paddingRight = `${gutter}px`;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismiss.current();
      } else if (event.key === "Tab") {
        // The one control there is.
        event.preventDefault();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      html.style.overflow = overflow;
      html.style.paddingRight = paddingRight;
      // Back to the egg it came from, if it's still there.
      if (before instanceof HTMLElement && before.isConnected) {
        before.focus({ preventScroll: true });
      }
    };
  }, []);

  const { box } = found;
  const stars = found.stars.map(
    ([x, y]) => [(x - box.x) / box.w, (y - box.y) / box.h] as [number, number]
  );

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="food-found-title"
      className="food-found"
      data-closing={closing ? "" : undefined}
    >
      <div className="found-stage">
        <div
          className="found-dish"
          style={{
            left: u(box.x - FOUND_STAGE.x),
            top: u(box.y - FOUND_STAGE.y),
            width: u(box.w),
            height: u(box.h),
          }}
        >
          <FoundSparkles stars={stars} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={art}
            src={`${FOUND_ASSETS}/${found.src}`}
            alt=""
            className="found-art"
            style={{ width: u(found.art.w), height: u(found.art.h) }}
          />
        </div>
        <p
          id="food-found-title"
          className="found-text"
          style={{ top: u(found.textY - FOUND_STAGE.y) }}
        >
          <span className="found-lead">You found {found.article}</span>
          <span className="found-name">{found.name}</span>
        </p>
      </div>
      <button
        ref={button}
        type="button"
        className="found-dismiss"
        aria-label={`Add ${FOOD_LABELS[food]} to your tray`}
        onClick={() => dismiss.current()}
      />
    </div>,
    document.body
  );
};
