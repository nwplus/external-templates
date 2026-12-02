"use client";

import { FoodFound } from "@/components/food-found";
import { TrayPopup } from "@/components/tray-popup";
import {
  TRAY_ASSETS as ASSETS,
  type Food,
  FOOD_LABELS,
  FOODS,
  FOUND_ART,
  FOUND_ASSETS,
  PLATES,
  plateStyle,
  TRAY,
} from "@/constants/food-tray";
import { cn } from "@/lib/utils";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export type { Food };

/** Hot food lets off steam once it's on the tray: where the wisps rise from
 * (the dish's centre, in tray px) and when, so they don't puff in step. */
const STEAM: { food: Food; x: number; y: number; delay: number }[] = [
  { food: "steamer-of-baozi", x: 30.4, y: 24, delay: 0 },
  { food: "laksa", x: 128.4, y: 80, delay: 5 },
  { food: "kwek-kwek", x: 134, y: 24, delay: 10 },
];

/** How long the tray stays out after food lands before tucking back. */
const TUCK_DELAY = 1600;

/** What's on the tray survives a reload, in this browser only. */
const STORAGE_KEY = "nwhacks2027:tray";
/** Whether the visitor has opened the tray before, in this browser. */
const OPENED_KEY = "nwhacks2027:tray-opened";
/** Whether they've opened it since it filled up: until then it hops. */
const FULL_OPENED_KEY = "nwhacks2027:tray-full-opened";

const readStored = (): Food[] => {
  try {
    const stored: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "[]"
    );
    return Array.isArray(stored)
      ? FOODS.filter((food) => stored.includes(food))
      : [];
  } catch {
    return [];
  }
};

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Collection = {
  /** Put `food` on the tray. It pops up big in the middle of the screen
   * first ("You found some …!"), then flies into its compartment. `origin`
   * is what was clicked. */
  collect: (food: Food, origin: Element) => void;
  /** Enter a sparkle (see `EggSparkle`) into the glint rotation. */
  registerSparkle: (el: HTMLElement, food: Food) => () => void;
  /** What's on the tray. */
  foods: readonly Food[];
};

const FoodCollectionContext = createContext<Collection>({
  collect: () => {},
  registerSparkle: () => () => {},
  foods: [],
});

export function useCollectFood() {
  return useContext(FoodCollectionContext).collect;
}

export function useRegisterSparkle() {
  return useContext(FoodCollectionContext).registerSparkle;
}

/** Whether `food` is on the tray already. */
export function useHasFood(food: Food) {
  return useContext(FoodCollectionContext).foods.includes(food);
}

const listFoods = (foods: readonly Food[]) =>
  foods.map((food) => FOOD_LABELS[food]).join(", ");

/** A found food on its way to the tray: the big `art` it popped up as,
 * from where it was on screen. */
type Flight = { id: number; food: Food; from: DOMRect; art: string };

/** Ease in and out of the arc, so the food leaves gently and settles. */
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
/** A found food's trip from the middle of the screen to the tray: its big
 * art shrinks along an arc onto where its plates sit (they're on the tray
 * already, hidden till it lands), steered frame by frame like FoodFlight. */
const ArtFlight = ({
  flight,
  tray,
  onLand,
}: {
  flight: Flight;
  tray: HTMLElement;
  onLand: (flight: Flight) => void;
}) => {
  const ref = useRef<HTMLImageElement>(null);

  useLayoutEffect(() => {
    const img = ref.current;
    if (!img) return;
    const { from } = flight;
    const start = {
      x: from.left + from.width / 2,
      y: from.top + from.height / 2,
    };
    const first = tray.getBoundingClientRect();
    const distance = Math.hypot(
      start.x - (first.left + first.width / 2),
      start.y - (first.top + first.height / 2)
    );
    const duration = Math.min(1300, 800 + distance * 0.35);
    // Laid out at its size on screen and only ever scaled down.
    img.style.width = `${from.width}px`;
    img.style.height = `${from.height}px`;
    let began: number | null = null;
    let frame = 0;

    const step = (now: number) => {
      began ??= now;
      const progress = Math.min((now - began) / duration, 1);
      // Where its plates sit in the tray, this frame.
      const boxes = [
        ...tray.querySelectorAll(`[data-food="${flight.food}"]`),
      ].map((plate) => plate.getBoundingClientRect());
      const box = boxes.length
        ? {
            left: Math.min(...boxes.map((b) => b.left)),
            right: Math.max(...boxes.map((b) => b.right)),
            top: Math.min(...boxes.map((b) => b.top)),
            bottom: Math.max(...boxes.map((b) => b.bottom)),
          }
        : first;
      const to = {
        x: (box.left + box.right) / 2,
        y: (box.top + box.bottom) / 2,
      };
      const end = (box.right - box.left) / from.width;
      const t = easeInOut(progress);
      const peak = {
        x: (start.x + to.x) / 2,
        y: Math.min(start.y, to.y) - Math.max(60, distance * 0.2),
      };
      const x =
        (1 - t) ** 2 * start.x + 2 * (1 - t) * t * peak.x + t * t * to.x;
      const y =
        (1 - t) ** 2 * start.y + 2 * (1 - t) * t * peak.y + t * t * to.y;
      const scale = 1 - (1 - end) * t;
      const rotate = -14 * Math.sin(Math.PI * t);
      img.style.transform = `translate(${x - from.width / 2}px, ${y - from.height / 2}px) scale(${scale}) rotate(${rotate}deg)`;
      if (progress < 1) frame = requestAnimationFrame(step);
      else onLand(flight);
    };
    step(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [flight, tray, onLand]);

  return (
    <div className="food-flight" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={ref} src={flight.art} alt="" className="collected-food" />
    </div>
  );
};

/** Wisps of steam that curl up off a hot dish now and then. */
const Steam = ({ x, y, delay }: { x: number; y: number; delay: number }) => (
  <span
    className="tray-steam"
    aria-hidden="true"
    style={
      {
        left: `${(x / TRAY.width) * 100}%`,
        top: `${(y / TRAY.height) * 100}%`,
        "--steam-delay": `${delay}s`,
      } as React.CSSProperties
    }
  >
    <SteamWisps />
  </span>
);

/** The two curling wisps of the tray's steam, shared with the easter eggs
 * that steam (the about scene's kwek kwek). */
export const SteamWisps = () =>
  [
    "M6 39c-4-5 4-8 0-13s4-8 0-13 3-7 0-11",
    "M6 39c4-5-4-8 0-13s-4-8 0-13-3-7 0-11",
  ].map((d) => (
    <svg key={d} className="tray-wisp" viewBox="0 0 12 40" aria-hidden="true">
      <path d={d} />
    </svg>
  ));

/**
 * The tray in the bottom-left corner of the screen, which fills up as the
 * visitor finds the easter eggs around the page. Sections call
 * `useCollectFood()` and hand it the food their egg gives. Each find pops
 * up big in the middle of the screen (FoodFound) until it's clicked away,
 * then flies into the tray.
 *
 * It peeks in from the left edge and wiggles now and then; clicking it
 * opens the enlarged tray (TrayPopup), where nugget explains the hunt and
 * hands over the stamp once all eight are found. Full, it hops now and
 * then until it's opened.
 *
 * It also runs the eggs' glints: every few seconds one sparkle on screen,
 * on an egg whose food is still missing, twinkles.
 */
export function FoodCollection({ children }: { children: ReactNode }) {
  const [foods, setFoods] = useState<Food[]>([]);
  // The food that just landed, for the screen reader.
  const [landed, setLanded] = useState<Food | null>(null);
  // A food that landed without flying in (reduced motion): it drops into
  // place instead.
  const [popped, setPopped] = useState<Food | null>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  // Foods just found, waiting their turn to pop up ("You found some …!")
  // before they fly to the tray. The first is up now.
  const [found, setFound] = useState<Food[]>([]);
  const [tray, setTray] = useState<HTMLButtonElement | null>(null);
  const flightId = useRef(0);
  // The tray rests mostly past the left edge. It slides all the way out to
  // catch food, and tucks back in a moment after the last one lands.
  const [out, setOut] = useState(false);
  const tuckTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // The enlarged tray, over the page; the corner tray hides while it's up.
  const [open, setOpen] = useState(false);
  // Once it's been opened, the tray has done its job of catching the eye:
  // from then on it sits all the way out in the corner, without wiggling.
  const [settled, setSettled] = useState(false);
  // Whether it's been opened since it filled up: until then it hops.
  const [fullOpened, setFullOpened] = useState(false);

  // Storage only exists in the browser, so the stored tray is read after the
  // first render (which matches the static export: an empty tray).
  useEffect(() => {
    const stored = readStored();
    if (stored.length) setFoods(stored);
    try {
      if (localStorage.getItem(OPENED_KEY) === "1") setSettled(true);
      if (localStorage.getItem(FULL_OPENED_KEY) === "1") setFullOpened(true);
    } catch {
      // Blocked storage: it peeks again on every visit.
    }
  }, []);

  // Fetch the tray's food art up front, so a plate has its size from the
  // first frame it's drawn; the big art for the pop-ups follows once the
  // page has settled.
  useEffect(() => {
    for (const { src } of PLATES) new Image().src = `${ASSETS}/${src}`;
    const later = setTimeout(() => {
      for (const { src } of Object.values(FOUND_ART)) {
        new Image().src = `${FOUND_ASSETS}/${src}`;
      }
    }, 3000);
    return () => clearTimeout(later);
  }, []);

  const collect = useCallback(
    (food: Food) => {
      if (foods.includes(food)) return;
      const next = [...foods, food];
      setFoods(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Private mode or blocked storage: the tray won't survive a reload.
      }
      setFound((current) => [...current, food]);
    },
    [foods]
  );

  /** The pop-up's been clicked away: its food flies from `art` to the tray. */
  const dismissFound = useCallback(
    (art: HTMLElement | null) => {
      const food = found[0];
      if (!food) return;
      // Food found before the tray has slid in (the hero's gate, right
      // away) calls the tray out now rather than flying off screen.
      for (const animation of tray?.getAnimations() ?? []) {
        if (
          animation instanceof CSSAnimation &&
          animation.animationName === "tray-slide-in"
        ) {
          animation.finish();
        }
      }
      clearTimeout(tuckTimer.current);
      setOut(true);
      const from = art?.getBoundingClientRect();
      if (from && from.width > 0 && !reducedMotion()) {
        setFlights((current) => [
          ...current,
          {
            id: ++flightId.current,
            food,
            from,
            art: `${FOUND_ASSETS}/${FOUND_ART[food].src}`,
          },
        ]);
      } else {
        setLanded(food);
        setPopped(food);
        tuckTimer.current = setTimeout(() => setOut(false), TUCK_DELAY);
      }
    },
    [found, tray]
  );
  const closeFound = useCallback(
    () => setFound((current) => current.slice(1)),
    []
  );
  useEffect(() => () => clearTimeout(tuckTimer.current), []);

  const land = useCallback(
    (flight: Flight) => {
      setFlights((current) => {
        const left = current.filter(({ id }) => id !== flight.id);
        if (!left.length) {
          clearTimeout(tuckTimer.current);
          tuckTimer.current = setTimeout(() => setOut(false), TUCK_DELAY);
        }
        return left;
      });
      setLanded(flight.food);
      // The tray dips under the food and springs back.
      tray?.animate(
        [
          { transform: "scale(1, 1)" },
          { transform: "scale(1.025, 0.96)", offset: 0.3 },
          { transform: "scale(0.995, 1.01)", offset: 0.65 },
          { transform: "scale(1, 1)" },
        ],
        { duration: 420, easing: "ease-out" }
      );
    },
    [tray]
  );

  // The glints: one sparkle at a time, on screen, for a food not yet found.
  const sparkles = useRef(new Map<HTMLElement, Food>());
  const foodsNow = useRef(foods);
  useEffect(() => {
    foodsNow.current = foods;
  }, [foods]);
  const registerSparkle = useCallback((el: HTMLElement, food: Food) => {
    sparkles.current.set(el, food);
    return () => {
      sparkles.current.delete(el);
    };
  }, []);
  useEffect(() => {
    if (reducedMotion()) return;
    let timer: ReturnType<typeof setTimeout>;
    const glint = () => {
      const onScreen = [...sparkles.current].filter(([el, food]) => {
        if (foodsNow.current.includes(food)) return false;
        const r = el.getBoundingClientRect();
        return (
          r.width > 0 &&
          r.bottom > 0 &&
          r.top < window.innerHeight &&
          r.right > 0 &&
          r.left < window.innerWidth
        );
      });
      if (onScreen.length && !document.hidden) {
        const [el] = onScreen[Math.floor(Math.random() * onScreen.length)];
        el.removeAttribute("data-on");
        void el.offsetWidth; // restart the twinkle if it's the same one
        el.setAttribute("data-on", "");
      }
      timer = setTimeout(glint, 3800 + Math.random() * 2800);
    };
    timer = setTimeout(glint, 2500);
    return () => clearTimeout(timer);
  }, []);

  // On the tray but not to be seen there yet.
  const flying = new Set([...flights.map(({ food }) => food), ...found]);
  const full = foods.length === FOODS.length;
  const cue = full && !fullOpened && !flying.size;
  const context = useMemo(
    () => ({ collect, registerSparkle, foods }),
    [collect, registerSparkle, foods]
  );

  return (
    <FoodCollectionContext.Provider value={context}>
      {children}
      <button
        ref={setTray}
        type="button"
        className="food-collection"
        data-out={out ? "" : undefined}
        data-settled={settled ? "" : undefined}
        data-hidden={open ? "" : undefined}
        data-cue={cue ? "" : undefined}
        aria-haspopup="dialog"
        aria-label={`Open food tray: ${
          foods.length
            ? `${foods.length} of ${FOODS.length} found, ${listFoods(foods)}`
            : "empty"
        }`}
        onClick={() => {
          setOpen(true);
          setSettled(true);
          if (full) setFullOpened(true);
          try {
            localStorage.setItem(OPENED_KEY, "1");
            if (full) localStorage.setItem(FULL_OPENED_KEY, "1");
          } catch {
            // Blocked storage: it settles for this visit only.
          }
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${ASSETS}/tray.svg`} alt="" className="food-tray" />
        {PLATES.filter(({ food }) => foods.includes(food)).map((plate) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={`${plate.src}-${plate.x}`}
            src={`${ASSETS}/${plate.src}`}
            alt=""
            className={cn(
              "collected-food",
              flying.has(plate.food) && "invisible"
            )}
            data-food={plate.food}
            data-landed={plate.food === popped ? "" : undefined}
            style={plateStyle(plate)}
          />
        ))}
        {STEAM.filter(
          ({ food }) => foods.includes(food) && !flying.has(food)
        ).map((steam) => (
          <Steam key={steam.food} {...steam} />
        ))}
      </button>
      {found[0] && (
        <FoodFound
          key={found[0]}
          food={found[0]}
          onDismiss={dismissFound}
          onClosed={closeFound}
        />
      )}
      {tray &&
        flights.map((flight) => (
          <ArtFlight
            key={flight.id}
            flight={flight}
            tray={tray}
            onLand={land}
          />
        ))}
      {open && tray && (
        <TrayPopup foods={foods} origin={tray} onClose={() => setOpen(false)} />
      )}
      <span className="sr-only" role="status">
        {landed ? `Collected ${FOOD_LABELS[landed]}!` : ""}
      </span>
    </FoodCollectionContext.Provider>
  );
}
