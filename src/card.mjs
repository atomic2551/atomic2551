// The frame that all small project pictures share: the scene above, the name and one sentence below.
import { AMBER, say, WHITE } from "./kit.mjs";

export const CARD = { w: 418, h: 318 }, LIVE = ["Live demo", "Jonli demo", "Живое демо"], TRY = ["Try it", "Sinash", "Открыть"];
/** an arrow that leaves to another page */
export const away = (x, y, fill = AMBER) => `<path transform="translate(${x} ${y})" d="M1 9L9 1M2.500 1H9v6.500" fill="none" stroke="${fill}" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>`;

/** name, state, button and sentence; `y` is the line of the name */
export function words(f, { w, y, name, claim, cta, wip = false, size = 27 }) {
  const title = f.text(name, 24, y, size, { f: "b" }), go = f.text(cta, w - 40, y, 15.5, { f: "b", fill: AMBER, anchor: "end", track: -4 }), state = wip ? f.text(["in progress", "davom etmoqda", "в работе"], 33 + title.width, y, 14, { fill: "#d5e6ea" }) : "", text = f.lines(claim, 24, y + 27, 16.3, w - 46, 21.5, { fill: WHITE });
  if ((state || title).left + (state || title).width > go.left - 8) throw new Error(`no room for the button: ${say(name)}, ${say(cta)}`); if (text.rows > 2) throw new Error(`the sentence is too long: ${say(claim)}`);
  return title + state + go + away(w - 34, y - 11) + text;
}
export function card(f, { paint, scene, label, edge, defs = "", ...text }) {
  const { w, h } = CARD; return f.svg(w, h, label, scene + `<path d="M0 ${h - 104}h${w}v104H0z" fill="${paint}"/>` + words(f, { w, y: h - 68, ...text }), { bg: paint, edge, defs });
}
