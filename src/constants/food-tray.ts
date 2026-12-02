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

/** A point or box in the Figma "… FOUND" frames (ITEM FOUND ANIMATION
 * STATES), in frame px. The frames are 1512 wide, or 1553 with the content
 * still centred on 776.5, so those are shifted 20.5 left to share one
 * 1512-wide stage. */
type Box = { x: number; y: number; w: number; h: number };

export const FOUND_ASSETS = "/assets/tray/found";

/** What pops up when a food is found: its big art and where things sit in
 * its "… FOUND" frame. `box` is the dish as laid out (the sparkles and
 * shine streaks ring it); the art is drawn from the box's top-left at its
 * own size, which runs a little past the box where it has a drop shadow.
 * `stars` are Star 10, 11 and 12's top-left corners, in that order (each
 * twinkles on its own beat). `textY` is the top of "You found some". */
export type FoundArt = {
  src: string;
  art: { w: number; h: number };
  box: Box;
  textY: number;
  /** "You found some" or "You found a". */
  article: "some" | "a";
  name: string;
  stars: [number, number][];
};

export const FOUND_ART: Record<Food, FoundArt> = {
  "steamer-of-baozi": {
    src: "steamer-of-baozi.svg",
    art: { w: 562.398, h: 562.398 },
    box: { x: 478, y: 144, w: 556, h: 556 },
    textY: 740,
    article: "some",
    name: "Baozi!",
    stars: [
      [1085, 356],
      [360, 197],
      [374, 629],
    ],
  },
  tanghulu: {
    src: "tanghulu.svg",
    art: { w: 640, h: 787 },
    box: { x: 436, y: 97, w: 639.5, h: 786 },
    textY: 733,
    article: "some",
    name: "Tanghulu!",
    stars: [
      [985, 487],
      [714.8, 130],
      [438, 380],
    ],
  },
  taiyaki: {
    src: "taiyaki.svg",
    art: { w: 791, h: 494 },
    box: { x: 369, y: 148.5, w: 774.1, h: 494 },
    textY: 724.5,
    article: "some",
    name: "Taiyaki!",
    stars: [
      [1021, 521.5],
      [345, 595],
      [905, 62],
    ],
  },
  "strawberry-mini-pancakes": {
    src: "strawberry-pancakes.png",
    art: { w: 655, h: 433 },
    box: { x: 430, y: 165.8, w: 652, h: 416.5 },
    textY: 664.3,
    article: "some",
    name: "Strawberry Pancakes!",
    stars: [
      [1057, 570],
      [335, 570],
      [313, 124],
    ],
  },
  "corn-dog": {
    src: "corn-dog.svg",
    art: { w: 542, h: 477 },
    box: { x: 492, y: 146, w: 541.4, h: 476.2 },
    textY: 684.2,
    article: "a",
    name: "Corndog!",
    stars: [
      [957.5, 491],
      [379.5, 352],
      [618.5, 89],
    ],
  },
  "kwek-kwek": {
    src: "kwek-kwek.svg",
    art: { w: 539, h: 520 },
    box: { x: 487.4, y: 151.9, w: 538.2, h: 519.1 },
    textY: 678,
    article: "some",
    name: "Kwek Kwek!",
    stars: [
      [1009.5, 434],
      [351.5, 271],
      [830.5, 155],
    ],
  },
  "mango-sticky-rice": {
    src: "mango-sticky-rice.svg",
    art: { w: 624, h: 532 },
    box: { x: 447, y: 149, w: 618, h: 524.4 },
    textY: 680.4,
    article: "some",
    name: "Mango Sticky Rice!",
    stars: [
      [1065.5, 586],
      [270.5, 388],
      [1117.5, 118],
    ],
  },
  laksa: {
    src: "laksa.svg",
    art: { w: 536, h: 536 },
    box: { x: 491, y: 130, w: 530, h: 530 },
    textY: 700,
    article: "some",
    name: "Laksa!",
    stars: [
      [1000.5, 569],
      [317.5, 382],
      [982.5, 103],
    ],
  },
};

/** The share of the 1512 x 982 frame the pop-up draws: everything drawn,
 * stars and streaks included, with a little air. */
export const FOUND_STAGE = { x: 240, y: 40, w: 1032, h: 870 };

/** BAOZI FOUND's five shine streaks, which shoot out from under the rim:
 * the way each points (deg, clockwise from right), where it starts as a
 * share of the dish's half-size, how far it travels and its size (px),
 * and when it fires (s into the 4.5s loop). The other dishes reuse them
 * round their own box. */
export const SHINE_STREAKS = [
  { angle: -122, reach: 0.75, travel: 155, w: 115, h: 12, at: 0.28 },
  { angle: -76, reach: 0.795, travel: 140, w: 90, h: 11, at: 0.57 },
  { angle: -36, reach: 0.725, travel: 155, w: 129, h: 14, at: 0.42 },
  { angle: 36, reach: 0.754, travel: 155, w: 113, h: 12, at: 0.91 },
  { angle: 178, reach: 0.712, travel: 155, w: 136, h: 13, at: 1.14 },
];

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
