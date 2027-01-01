// The crowd: every cursor knows its place in each shape. It flies there in a swirl, plays its part and goes on to the next one.
import { n, pc, WHITE } from "./kit.mjs";

/** film: the picture; places: one crowd from stand() per shape, moved to [x, y] of the picture by `to`; at: the second when the crowd leaves for it;
 *  size: how big a cursor is; enter: fly in from outside when the page opens; hub: the middle of the swirl */
export function flock(film, { places, to, at, size, count, rnd, w, h, hub, spread = 0.34, enter = false }) {
  const { T, lead } = film, loop = (d) => `dur="${n(T, 2)}s" begin="-${n(lead - d, 2)}s" repeatCount="indefinite"`, hold = "0 0 1 1", r = Math.round;
  const routes = places.map((p) => { const order = Array.from({ length: count }, (_, i) => p[i % p.length]); for (let i = count - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } return order; });
  const times = [0], eases = []; at.forEach((c, s) => { if (s) { times.push(c); eases.push(hold); } times.push(c + 1, c + 1.95, c + 2.4, c + 2.9, c + 3.35); eases.push(".6 0 .2 1", hold, ".3 0 .2 1", ".5 0 .5 1", ".6 0 .3 1"); }); times.push(T); eases.push(hold);
  const keys = `keyTimes="${times.map((v) => pc(v / T, 3)).join(";")}" calcMode="spline" keySplines="${eases.join(";")}"`;
  const body = Array.from({ length: count }, (_, i) => {
    const d = rnd() * spread, put = ([x, y], s) => `${r(x + to[s][0])} ${r(y + to[s][1])}`, stops = routes.map((l, s) => { const q = l[i], home = put(q, s), one = put(q[3], s), two = put(q[4], s); return [home, one, two, places[s].gone ? two : home]; }), last = (s) => stops.at(s - 1)[3];
    const moves = stops.flatMap(([home, one, two, end], s) => [...(s ? [last(s)] : []), home, home, one, two, end]), tones = routes.map((l) => (l[i][2] === WHITE ? "#fff" : l[i][2])), painted = tones.some((c) => c !== tones[0]), from = `${r((rnd() - 0.5) * w * 2 + w / 2)} ${r(rnd() < 0.5 ? -50 - rnd() * 180 : h + 40 + rnd() * 180)}`;
    return `<use href="#i" class="d" style="--p:${stops[0][0].split(" ").map((v) => v + "px")}" fill="${tones[0]}" transform="translate(${stops[0][0]})"><animateTransform attributeName="transform" type="translate" ${loop(d)} ${keys} values="${[last(0), ...moves, last(0)].join(";")}"/>${painted ? `<animate attributeName="fill" ${loop(d)} calcMode="discrete" keyTimes="0;${at.map((c) => pc((c + 0.5) / T)).join(";")}" values="${tones.at(-1)};${tones.join(";")}"/>` : ""}${enter ? `<animateTransform attributeName="transform" type="translate" dur="${n(1.05 + d * 1.5, 2)}s" begin="0s" calcMode="spline" keyTimes="0;1" keySplines=".2 .7 .3 1" values="${from};${stops[0][0]}"/>` : ""}</use>`;
  }).join("");
  film.defs.push(`<path id="i" d="M-7.500-9.500l6.400 19 3.100-7.800L10.100-1.500z" transform="scale(${n(size, 3)})"/>`);
  // the whole crowd leans into the turn and draws together on its way
  const swirl = film.act([[0, { r: 0, s: 1 }], ...at.flatMap((c, s) => [[c + 0.05, { r: 0, s: 1 }, "in"], [c + 0.55, { r: s % 2 ? -64 : 64, s: 0.62 }, "out"], [c + 1.25, { r: 0, s: 1 }]])], `<g transform="translate(${-hub[0]} ${-hub[1]})">${body}</g>`);
  return { body: `<g transform="translate(${hub.join(" ")})">${swirl}</g>`, css: ".d{transform:translate(var(--p))!important;fill:#fff!important}" };
}
