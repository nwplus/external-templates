export type Food =
  | "steamer-of-baozi"
  | "kwek-kwek"
  | "corn-dog"
  | "laksa"
  | "mango-sticky-rice"
  | "tanghulu"
  | "taiyaki"
  | "strawberry-mini-pancakes";

/** What the screen reader calls each food ("Collected laksa!"). */
export const FOOD_LABELS: Record<Food, string> = {
  "steamer-of-baozi": "a steamer of baozi",
  "kwek-kwek": "kwek kwek",
  "corn-dog": "Korean fried hotdogs",
  laksa: "laksa",
  "mango-sticky-rice": "mango sticky rice",
  tanghulu: "tanghulu",
  taiyaki: "taiyaki",
  "strawberry-mini-pancakes": "strawberry mini pancakes",
};
export const FOODS = Object.keys(FOOD_LABELS) as Food[];

/** The food's name over the enlarged tray when it's picked (Figma "food
 * highlighted"). */
export const FOOD_NAMES: Record<Food, string> = {
  "steamer-of-baozi": "Baozi",
  "kwek-kwek": "Kwek Kwek and Manong’s Sawsawan",
  "corn-dog": "Corn dogs",
  laksa: "Laksa",
  "mango-sticky-rice": "Mango sticky rice",
  tanghulu: "Tanghulu",
  taiyaki: "Taiyaki",
  "strawberry-mini-pancakes": "Strawberry pancakes",
};

/** How nugget asks for a bite: "Do you think you can share some … with me?" */
export const FOOD_ASKS: Record<Food, string> = {
  "steamer-of-baozi": "baozi",
  "kwek-kwek": "kwek kwek",
  "corn-dog": "corn dogs",
  laksa: "laksa",
  "mango-sticky-rice": "mango sticky rice",
  tanghulu: "tanghulu",
  taiyaki: "taiyaki",
  "strawberry-mini-pancakes": "pancakes",
};

/** The Figma tray ("food tray" in "fireworks hero w filled tray"). */
export const TRAY = { width: 157.718, height: 113.128 };
export const TRAY_ASSETS = "/assets/sponsors/interactive";

export type Plate = {
  food: Food;
  src: string;
  x: number;
  y: number;
  w: number;
};

/** Each food's art in the filled tray, bottom layer first as in Figma: its
 * export's top-left and width, in tray px. Kwek kwek comes with its dipping
 * sauce, and the taiyaki are a pair. */
export const PLATES: Plate[] = [
  {
    food: "steamer-of-baozi",
    src: "steamer-of-baozi.svg",
    x: 4.867,
    y: 3.311,
    w: 52,
  },
  { food: "kwek-kwek", src: "kwek-kwek.svg", x: 109.906, y: 1.873, w: 58 },
  { food: "corn-dog", src: "corn-dog.svg", x: 125.783, y: -2.726, w: 48 },
  { food: "laksa", src: "laksa.svg?v=2", x: 105.535, y: 61.725, w: 46 },
  {
    food: "mango-sticky-rice",
    src: "mango-sticky-rice.svg?v=2",
    x: 29.402,
    y: 61.38,
    w: 61,
  },
  { food: "tanghulu", src: "tanghulu.svg?v=2", x: -10.02, y: 55.497, w: 47 },
  {
    food: "kwek-kwek",
    src: "manongs-sawsawan.svg",
    x: 112.35,
    y: 30.765,
    w: 25,
  },
  { food: "taiyaki", src: "taiyaki.svg?v=2", x: 60.748, y: 0.194, w: 36 },
  { food: "taiyaki", src: "taiyaki.svg?v=2", x: 71.457, y: 4.284, w: 36 },
  {
    food: "strawberry-mini-pancakes",
    src: "strawberry-pancakes.png",
    x: 62.502,
    y: 27.02,
    w: 43,
  },
];

export const platesOf = (food: Food) =>
  PLATES.filter((plate) => plate.food === food);

/** A plate's place in the tray, as percentages of the tray. */
export const plateStyle = ({ x, y, w }: Plate) => ({
  left: `${(x / TRAY.width) * 100}%`,
  top: `${(y / TRAY.height) * 100}%`,
  width: `${(w / TRAY.width) * 100}%`,
});

/** Where each food sits in the tray, in tray px: the middle of the dish
 * (it grows from here when picked) and whether its name goes above the tray
 * or below it, as in the Figma "… selected" frames. */
export const FOOD_SPOTS: Record<
  Food,
  { x: number; y: number; label: "above" | "below" }
> = {
  "steamer-of-baozi": { x: 30.1, y: 28.5, label: "above" },
  taiyaki: { x: 83.9, y: 14.6, label: "above" },
  "strawberry-mini-pancakes": { x: 83.8, y: 41.4, label: "above" },
  "kwek-kwek": { x: 138.6, y: 32, label: "above" },
  "corn-dog": { x: 149.4, y: 23.1, label: "above" },
  tanghulu: { x: 13.3, y: 93.5, label: "below" },
  "mango-sticky-rice": { x: 59.5, y: 84.1, label: "below" },
  laksa: { x: 128.1, y: 84.3, label: "below" },
};

/** The stamp the full tray earns: a printable code from admin's stampbook,
 * signed by the API. Rotating its secret there turns this link off. */
export const STAMP_UNLOCK_URL =
  "https://portal.nwplus.io/nwhacks/stampbook?unlockStamp=460ecc3e-c5d7-45cc-b8a5-47639c7cdc2e.AgPxISuuVCTt-Jw0my8nAQ";

/** What nugget says about the tray as a whole (Figma "Original pop up",
 * "Mid progress", "All items found pop up"). */
export const trayLine = (found: number) => {
  if (found === 0)
    return "Your food tray is empty! Find the eight delicacies hidden in each section to earn a stamp.";
  if (found < FOODS.length)
    return `You have ${found}/${FOODS.length} delicacies! Find the rest of them to earn a stamp.`;
  return "Yay! Your food tray is full! Here’s a stamp as a reward.";
};

/** What nugget asks for: the picked food, or everything once the tray is
 * full and nothing is picked. Null when there's nothing to ask for. */
export const askLine = (
  picked: Food | null,
  collected: readonly Food[]
): string | null => {
  if (picked && collected.includes(picked))
    return `Do you think you can share some ${FOOD_ASKS[picked]} with me?`;
  if (!picked && collected.length === FOODS.length)
    return "Do you think you can share some yummies with me?";
  return null;
};
