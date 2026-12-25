import { type Sticker, stickers } from "@/lib/stickers";

/** Where each sticker rests and how it enters. The stickers themselves are listed in lib/stickers.ts. */

/** Centre in % of the board and width in board pixels (see StickerTray.module.css); `rotate` in degrees. */
type Spot = {
  lg: [x: number, y: number, w: number];
  sm: [x: number, y: number, w: number];
  rotate: number;
  /** Entrance: side, place in the order, and extra degrees that unwind on arrival. Others come last, from their nearer side. */
  enter?: { from: "left" | "right"; i: number; turn: number };
};

const spots: Record<string, Spot> = {
  guitar: { lg: [16, 49, 345], sm: [27, 28, 190], rotate: -9, enter: { from: "left", i: 2, turn: 5 } },
  brain: { lg: [33.5, 61, 310], sm: [70, 20, 165], rotate: 5, enter: { from: "left", i: 1, turn: 7 } },
  elon: { lg: [53, 46, 265], sm: [27, 66, 150], rotate: -4, enter: { from: "left", i: 0, turn: 6 } },
  einstein: { lg: [70, 61, 225], sm: [58, 49, 125], rotate: 7, enter: { from: "right", i: 1, turn: 8 } },
  starship: { lg: [87, 49, 300], sm: [78, 70, 160], rotate: 6, enter: { from: "right", i: 2, turn: 5 } },
};
/** Places for stickers added later, used in order. */
const spare: Spot[] = [
  { lg: [27, 24, 150], sm: [50, 82, 95], rotate: 8 },
  { lg: [46, 82, 150], sm: [48, 10, 90], rotate: -7 },
  { lg: [64, 20, 145], sm: [14, 46, 90], rotate: 5 },
  { lg: [80, 82, 150], sm: [87, 43, 88], rotate: -9 },
  { lg: [5, 82, 140], sm: [17, 86, 88], rotate: 6 },
];
const extras = stickers.filter((s) => !spots[s.id]);
export const spotFor = (s: Sticker) => spots[s.id] ?? spare[extras.indexOf(s) % spare.length];

/** -1 from the left, 1 from the right. */
export const sideOf = ({ enter }: Spot, x: number) => ((enter ? enter.from === "left" : x < 50) ? -1 : 1);
