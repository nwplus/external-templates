"use client";

import { SlabButton } from "@/components/ui/slab-button";
import {
  askLine,
  type Food,
  FOOD_NAMES,
  FOOD_SPOTS,
  FOODS,
  PLATES,
  platesOf,
  plateStyle,
  STAMP_UNLOCK_URL,
  TRAY,
  TRAY_ASSETS,
  trayLine,
} from "@/constants/food-tray";
import { useIsDesktop } from "@/hooks/use-is-desktop";
import { cn } from "@/lib/utils";

import {
  type CSSProperties,
  type MouseEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

import "./tray-popup.css";

/*
 * Every place below is in Figma px on the "Original pop up" frame
 * (1642 x 1082) and its "All items found" and "… selected" siblings. The
 * scene (nugget, tray, stamp, food names) is the part both layouts share;
 * the desktop stage adds the speech bubbles and the button around it as
 * drawn, while the phone stacks them above and below.
 */
const ART = "/assets/tray";
const SCENE = { x: 300, y: 110, w: 1060, h: 935 };
const STAGE = { x: 290, y: 40, w: 1340, h: 1010 };
/** The enlarged tray, and how many Figma px one tray px is. */
const BIG_TRAY = { x: 362.17, y: 341, w: 810, h: 581 };
const SCALE = BIG_TRAY.w / TRAY.width;

/** A length in Figma px, drawn at the scene's scale (`--u`, see the CSS). */
const u = (px: number) => `calc(${px} * var(--u))`;
/** A box in Figma px, placed in the scene. */
const at = (x: number, y: number, w?: number, h?: number): CSSProperties => ({
  left: u(x - SCENE.x),
  top: u(y - SCENE.y),
  ...(w !== undefined && { width: u(w) }),
  ...(h !== undefined && { height: u(h) }),
});

/** A turned layer, as Figma exports it: the art's own size and turn,
 * centred in the box the turned art fills. */
type Layer = {
  src: string;
  box: [x: number, y: number, w: number, h: number];
  art: [w: number, h: number];
  turn: number;
  /** How far the export bleeds past the art (a stroke), as CSS `inset`. */
  bleed?: string;
};

/** Nugget in her tennis kit, behind the tray, layered as in Figma. */
const NUGGET: Layer[] = [
  {
    src: "nugget.svg",
    box: [914.68, 125.42, 412.042, 404.887],
    art: [338.488, 328.362],
    turn: 15.03,
  },
  {
    src: "shirt.svg",
    box: [945.27, 252.34, 261.563, 192.781],
    art: [233.89, 134.501],
    turn: 15.7,
  },
  {
    src: "strap.svg",
    box: [968.42, 260.03, 237.185, 145.144],
    art: [221.5, 88.5],
    turn: 15.7,
    bleed: "-7.87% 0 -8.47% -1.26%",
  },
  {
    src: "clasp.svg",
    box: [990.14, 257.44, 32.76, 32.985],
    art: [26.491, 26.817],
    turn: 15.7,
  },
  {
    src: "pouch.svg",
    box: [984.14, 276.21, 201.237, 157.12],
    art: [177.156, 113.406],
    turn: 15.7,
  },
  {
    src: "logo.svg",
    box: [1065.4, 362.19, 12.484, 12.692],
    art: [8.375, 9.564],
    turn: 37.9,
  },
  {
    src: "skirt.svg",
    box: [915.47, 360.96, 270.626, 136.37],
    art: [262, 68],
    turn: 15.7,
  },
];
/** Her paws, over the tray's rim. */
const ARMS: Layer = {
  src: "arms.svg",
  box: [909.4, 220.9, 348.947, 221.367],
  art: [323.053, 142.488],
  turn: 15.03,
};
const STAMP = { x: 1204, y: 205, size: 135 };

const LayerArt = ({ src, box: [x, y, w, h], art, turn, bleed }: Layer) => (
  <div className="tray-layer" style={at(x, y, w, h)}>
    <div
      className="relative shrink-0"
      style={{ width: u(art[0]), height: u(art[1]), rotate: `${turn}deg` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${ART}/${src}`}
        alt=""
        className="absolute block size-full max-w-none"
        style={bleed ? { inset: bleed } : { inset: 0 }}
      />
    </div>
  </div>
);

/** Offsets (px) around the pointer that still count as on a dish. */
const NEAR = [
  [0, 0],
  [6, 0],
  [-6, 0],
  [0, 6],
  [0, -6],
];

type Mask = { alpha: Uint8ClampedArray; width: number; height: number };
const MASK_WIDTH = 160;

/** Each plate's opacity, sampled small, keyed by its `src`. Until a mask
 * has loaded, its plate is hit by its box. */
const useFoodMasks = () => {
  const masks = useRef(new Map<string, Mask>());
  useEffect(() => {
    for (const src of new Set(PLATES.map((plate) => plate.src))) {
      const image = new Image();
      image.onload = () => {
        const width = MASK_WIDTH;
        const height = Math.max(
          1,
          Math.round((width * image.naturalHeight) / image.naturalWidth)
        );
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) return;
        context.drawImage(image, 0, 0, width, height);
        const { data } = context.getImageData(0, 0, width, height);
        const alpha = new Uint8ClampedArray(width * height);
        for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3];
        masks.current.set(src, { alpha, width, height });
      };
      image.src = `${TRAY_ASSETS}/${src}`;
    }
  }, []);
  return masks;
};

/** Whether the visitor has followed the stamp link, in this browser. */
const CLAIMED_KEY = "nwhacks2027:stamp-claimed";

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Where a picked food's name goes: over or under the tray, lined up with
 * the dish but kept inside the tray's width. */
const labelStyle = (food: Food): CSSProperties => {
  const spot = FOOD_SPOTS[food];
  const share = spot.x / TRAY.width;
  const [x, shift, align] =
    share < 0.3
      ? [BIG_TRAY.x, "0", "left"]
      : share > 0.7
        ? [BIG_TRAY.x + BIG_TRAY.w, "-100%", "right"]
        : [BIG_TRAY.x + spot.x * SCALE, "-50%", "center"];
  return spot.label === "above"
    ? {
        // High enough to clear a top-row dish grown past the rim.
        ...at(x, BIG_TRAY.y - 50),
        translate: `${shift} -100%`,
        textAlign: align as CSSProperties["textAlign"],
      }
    : {
        ...at(x, BIG_TRAY.y + BIG_TRAY.h + 10),
        translate: `${shift} 0`,
        textAlign: align as CSSProperties["textAlign"],
      };
};

type Props = {
  foods: readonly Food[];
  /** The corner tray: the enlarged one grows out of it and shrinks back. */
  origin: HTMLElement;
  /** Called once the closing animation is done. */
  onClose: () => void;
};

/**
 * The enlarged food tray, over a dimmed page: what's been found sits in
 * its compartments and what's missing is a grey silhouette. Nugget, leaning
 * on the tray, says how the hunt is going and asks for a bite of whatever
 * is picked (hovered, focused or tapped). With all eight found, the stamp
 * she holds links to the portal, which unlocks it.
 *
 * It grows out of the corner tray and shrinks back into it. Closes on "Let's
 * eat!", Esc, or a click on the backdrop; focus stays inside while it's up
 * and goes back to the corner tray after.
 */
export const TrayPopup = ({ foods, origin, onClose }: Props) => {
  const isDesktop = useIsDesktop() !== false;
  const root = useRef<HTMLDivElement>(null);
  const bigTray = useRef<HTMLDivElement>(null);
  const eatButton = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<Food | null>(null);
  const [closing, setClosing] = useState(false);
  const [claimed, setClaimed] = useState(false);
  // Whether the mouse is over a dish (for the cursor).
  const [pointing, setPointing] = useState(false);
  const masks = useFoodMasks();

  /**
   * The food drawn at a point on screen, by the art's own pixels rather
   * than its box: the dishes' boxes overlap (the corn dog's lies across
   * the kwek kwek's), so boxes would pick whichever is on top, even over
   * empty space. The picked food is drawn on top, so it's tried first. A
   * near miss of a few px still counts, for the thin skewers.
   */
  const foodAt = (x: number, y: number): Food | null => {
    const plates = [
      ...(bigTray.current?.querySelectorAll<HTMLImageElement>(".tray-plate") ??
        []),
    ].reverse();
    plates.sort(
      (a, b) =>
        Number(b.dataset.food === picked) - Number(a.dataset.food === picked)
    );
    for (const reach of [[[0, 0]], NEAR]) {
      for (const plate of plates) {
        const box = plate.getBoundingClientRect();
        const mask = masks.current.get(plate.dataset.src ?? "");
        const hit = reach.some(([dx, dy]) => {
          const fx = (x + dx - box.left) / box.width;
          const fy = (y + dy - box.top) / box.height;
          if (fx < 0 || fx >= 1 || fy < 0 || fy >= 1) return false;
          if (!mask) return true;
          const i =
            Math.floor(fy * mask.height) * mask.width +
            Math.floor(fx * mask.width);
          return mask.alpha[i] > 40;
        });
        if (hit) return plate.dataset.food as Food;
      }
    }
    return null;
  };
  const full = foods.length === FOODS.length;
  const status = trayLine(foods.length);
  const ask = askLine(picked, foods);

  useEffect(() => {
    try {
      setClaimed(localStorage.getItem(CLAIMED_KEY) === "1");
    } catch {
      // Blocked storage: the stamp just keeps pulsing.
    }
  }, []);

  /** The transform that lays the enlarged tray over the corner one. */
  const overOrigin = useCallback(() => {
    const tray = bigTray.current;
    if (!tray) return "none";
    const from = origin.getBoundingClientRect();
    const to = tray.getBoundingClientRect();
    return `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`;
  }, [origin]);

  // Grow out of the corner tray.
  useLayoutEffect(() => {
    if (reducedMotion()) return;
    bigTray.current?.animate(
      [{ transform: overOrigin() }, { transform: "none" }],
      { duration: 650, easing: "cubic-bezier(0.22, 1.15, 0.36, 1)" }
    );
  }, [overOrigin]);

  // Kept in refs so `close` stays the same function for the whole time
  // it's up, and the focus effect below runs once.
  const closingNow = useRef(false);
  const onCloseNow = useRef(onClose);
  useEffect(() => {
    onCloseNow.current = onClose;
  }, [onClose]);

  const close = useCallback(() => {
    if (closingNow.current) return;
    closingNow.current = true;
    setClosing(true);
    setPicked(null);
    const done = () => onCloseNow.current();
    const tray = bigTray.current;
    if (!tray || reducedMotion()) {
      setTimeout(done, tray ? 150 : 0);
      return;
    }
    tray
      .animate([{ transform: "none" }, { transform: overOrigin() }], {
        duration: 420,
        easing: "cubic-bezier(0.5, 0, 0.75, 0)",
        fill: "forwards",
      })
      .finished.then(done, done);
  }, [overOrigin]);

  // Focus, Esc, the Tab loop and the scroll lock, like the lightbox.
  useEffect(() => {
    eatButton.current?.querySelector("button")?.focus({ preventScroll: true });

    const html = document.documentElement;
    const overflow = html.style.overflow;
    const paddingRight = html.style.paddingRight;
    const gutter = window.innerWidth - html.clientWidth;
    html.style.overflow = "hidden";
    if (gutter > 0) html.style.paddingRight = `${gutter}px`;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "Tab" && root.current) {
        const stops = [
          ...root.current.querySelectorAll<HTMLElement>("button, a[href]"),
        ];
        const first = stops[0];
        const last = stops[stops.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      html.style.overflow = overflow;
      html.style.paddingRight = paddingRight;
      // Back to the corner tray, which opened it (it was hidden meanwhile,
      // so it lost focus).
      origin.focus({ preventScroll: true });
    };
  }, [close, origin]);

  // A click on empty space (not on art or a control) closes it.
  const onBackdrop = (event: MouseEvent) => {
    if ((event.target as HTMLElement).hasAttribute("data-backdrop")) close();
  };

  const claim = () => {
    setClaimed(true);
    try {
      localStorage.setItem(CLAIMED_KEY, "1");
    } catch {
      // Blocked storage: nothing to remember it in.
    }
  };

  const scene = (
    <div
      className={cn("tray-scene", !isDesktop && "tray-scene-phone")}
      style={
        isDesktop
          ? { ...stageAt(SCENE.x, SCENE.y, SCENE.w), height: u(SCENE.h) }
          : undefined
      }
      data-backdrop
    >
      <div className="tray-nugget">
        {NUGGET.map((layer) => (
          <LayerArt key={layer.src} {...layer} />
        ))}
      </div>

      <div
        ref={bigTray}
        className="tray-big"
        data-pointing={pointing ? "" : undefined}
        style={at(BIG_TRAY.x, BIG_TRAY.y, BIG_TRAY.w, BIG_TRAY.h)}
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return;
          const food = foodAt(event.clientX, event.clientY);
          setPointing(food !== null);
          setPicked(food);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType !== "mouse") return;
          setPointing(false);
          setPicked(null);
        }}
        onClick={(event) => {
          const food = foodAt(event.clientX, event.clientY);
          if (food) setPicked(food);
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${TRAY_ASSETS}/tray.svg`} alt="" className="food-tray" />
        {FOODS.map((food) => {
          const found = foods.includes(food);
          const spot = FOOD_SPOTS[food];
          return (
            <button
              key={food}
              type="button"
              className="tray-food"
              data-picked={picked === food ? "" : undefined}
              data-missing={found ? undefined : ""}
              aria-label={found ? FOOD_NAMES[food] : "A food you haven't found"}
              style={{
                transformOrigin: `${(spot.x / TRAY.width) * 100}% ${(spot.y / TRAY.height) * 100}%`,
              }}
              onFocus={() => setPicked(food)}
              onBlur={() => setPicked((now) => (now === food ? null : now))}
            >
              {platesOf(food).map((plate) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={`${plate.src}-${plate.x}`}
                  src={`${TRAY_ASSETS}/${plate.src}`}
                  alt=""
                  className="tray-plate"
                  data-food={food}
                  data-src={plate.src}
                  style={plateStyle(plate)}
                />
              ))}
            </button>
          );
        })}
      </div>

      <div className="tray-arms">
        <LayerArt {...ARMS} />
      </div>

      <div
        className="tray-stamp"
        style={at(STAMP.x, STAMP.y, STAMP.size, STAMP.size)}
      >
        {full ? (
          <a
            href={STAMP_UNLOCK_URL}
            target="_blank"
            rel="noreferrer"
            onClick={claim}
            className="tray-stamp-link"
            data-claimed={claimed ? "" : undefined}
            aria-label="Claim your stamp on the nwPlus portal (opens in a new tab)"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${ART}/stamp.png`}
              alt=""
              className="size-full rounded-full"
            />
            <span className="tray-stamp-tag" aria-hidden="true">
              {claimed ? "Open stamp ↗" : "Claim stamp ↗"}
            </span>
          </a>
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${ART}/stamp-placeholder.svg`}
              alt=""
              className="absolute inset-0 size-full"
            />
            <span className="tray-stamp-mystery" aria-hidden="true">
              ?
            </span>
          </>
        )}
      </div>

      {picked && (
        <p key={picked} className="tray-food-name" style={labelStyle(picked)}>
          {foods.includes(picked) ? FOOD_NAMES[picked] : "???"}
        </p>
      )}
    </div>
  );

  const statusBubble = (
    <Bubble
      side="status"
      id="tray-status"
      style={
        isDesktop
          ? { ...stageAt(509.99, 269.43, 359), translate: "0 -100%" }
          : undefined
      }
    >
      {status}
    </Bubble>
  );
  const askBubble = (
    <Bubble
      side="ask"
      hidden={!ask}
      style={isDesktop ? stageAt(1247, 445.65, 359) : undefined}
    >
      {ask}
    </Bubble>
  );
  const eat = (
    <div
      ref={eatButton}
      className="tray-eat"
      style={isDesktop ? stageAt(1201, 966, 394) : undefined}
    >
      <SlabButton
        face="#d44d4e"
        slab="#b83637"
        onClick={close}
        className="w-full font-medium"
      >
        Let&rsquo;s eat!
      </SlabButton>
    </div>
  );

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label="Your food tray"
      aria-describedby="tray-status"
      className="tray-popup"
      data-closing={closing ? "" : undefined}
      data-backdrop
      onClick={onBackdrop}
    >
      {isDesktop ? (
        <div className="tray-stage" data-backdrop>
          {statusBubble}
          {scene}
          {askBubble}
          {eat}
        </div>
      ) : (
        <div className="tray-sheet" data-backdrop>
          {statusBubble}
          {scene}
          {askBubble}
          {eat}
        </div>
      )}
      <span className="sr-only" aria-live="polite">
        {ask ?? ""}
      </span>
    </div>,
    document.body
  );
};

/** A box in Figma px, placed on the desktop stage. */
const stageAt = (x: number, y: number, w: number): CSSProperties => ({
  position: "absolute",
  left: u(x - STAGE.x),
  top: u(y - STAGE.y),
  width: u(w),
});

/**
 * One of nugget's speech bubbles. The status one has its tail at the bottom
 * right, reaching down to her; the ask one has it at the top left, reaching
 * up. Each grows with its text, so a longer line or bigger type still fits.
 */
const Bubble = ({
  side,
  id,
  hidden = false,
  style,
  children,
}: {
  side: "status" | "ask";
  id?: string;
  hidden?: boolean;
  style?: CSSProperties;
  children: React.ReactNode;
}) => (
  <div
    className="tray-bubble"
    data-side={side}
    data-hidden={hidden ? "" : undefined}
    // The ask is read out by the live region instead (see TrayPopup).
    aria-hidden={side === "ask" ? true : undefined}
    style={style}
  >
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img
      src={`${ART}/${side === "status" ? "bubble-left" : "bubble-right"}.svg`}
      alt=""
      className="tray-bubble-shape"
    />
    <p id={id} key={String(children)} className="tray-bubble-text">
      {children}
    </p>
  </div>
);
