// The frame that all small project pictures share: the scene above, the name and one sentence below.
import { AMBER, WHITE } from "./kit.mjs";

export const CARD = { w: 418, h: 318 };
/** an arrow that leaves to another page */
export const away = (x, y, fill = AMBER) => `<path transform="translate(${x} ${y})" d="M1 9L9 1M2.500 1H9v6.500" fill="none" stroke="${fill}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>`;

export function card(f, { name, claim, cta, paint, scene, label, edge, defs = "", wip = false }) {
  const { w, h } = CARD, title = f.text(name, 24, h - 68, 27, { f: "b" }), go = f.text(cta, w - 40, h - 68, 15.5, { f: "b", fill: AMBER, anchor: "end", track: -4 });
  return f.svg(w, h, label, scene + `<path d="M0 ${h - 104}h${w}v104H0z" fill="${paint}"/>` + title + (wip ? f.text("in progress", 33 + title.width, h - 68, 14, { fill: "#d5e6ea" }) : "") + go + away(w - 34, h - 79) + f.lines(claim, 24, h - 41, 16.3, w - 46, 21.5, { fill: WHITE }), { bg: paint, edge, defs });
}
