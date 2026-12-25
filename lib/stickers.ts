export type Sticker = {
  id: string;
  src: string; // "/stickers/<id>.webp", transparent, white border baked in
  width: number; // intrinsic px
  height: number;
  alt: string;
  kind: "me" | "object";
};
export const stickers: Sticker[] = [
  {
    id: "guitar",
    src: "/stickers/guitar.webp",
    width: 900,
    height: 871,
    alt: "Sunburst electric guitar",
    kind: "object",
  },
  {
    id: "brain",
    src: "/stickers/brain.webp",
    width: 900,
    height: 649,
    alt: "Cartoon brain with Update selected in a menu",
    kind: "object",
  },
  {
    id: "elon",
    src: "/stickers/elon.webp",
    width: 576,
    height: 646,
    alt: "Smiling man in a plaid shirt with one hand raised",
    kind: "object",
  },
  {
    id: "einstein",
    src: "/stickers/einstein.webp",
    width: 555,
    height: 586,
    alt: "Line drawing of Albert Einstein",
    kind: "object",
  },
  {
    id: "starship",
    src: "/stickers/starship.webp",
    width: 716,
    height: 900,
    alt: "Grey line drawing of a Starship rocket",
    kind: "object",
  },
];
