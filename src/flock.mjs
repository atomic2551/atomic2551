// The crowd: every cursor knows its place in each shape, turns to the next one, flies there and stands up again.
import { n, pc, WHITE } from "./kit.mjs";

/** film: the picture; places: one list of [x, y, colour] per shape; at: the second when the crowd leaves for that shape; size: how big a cursor is; enter: fly in from outside when the page opens */
export function flock(film, { places, at, size, count, rnd, w, h, spread = 0.45, enter = false }) {
  const { T, lead } = film, last = places.length - 1, loop = (d) => `dur="${n(T, 2)}s" begin="-${n(lead - d, 2)}s" repeatCount="indefinite"`;
  const routes = places.map((p) => { const order = Array.from({ length: count }, (_, i) => p[i % p.length]); for (let i = count - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } return order; });
  const moveT = [0], moveS = [], turnT = [0], turnS = [], hold = "0 0 1 1";
  at.forEach((c, s) => { if (s) { moveT.push(c); moveS.push(hold); turnT.push(c); turnS.push(hold); } moveT.push(c + 0.18, c + 0.95); moveS.push(hold, ".45 0 .2 1"); turnT.push(c + 0.2, c + 0.85, c + 1.2); turnS.push(".4 0 .6 1", hold, ".2 .7 .3 1"); });
  for (const [t, s] of [[moveT, moveS], [turnT, turnS]]) { t.push(T); s.push(hold); }
  const keys = (t, s) => `keyTimes="${t.map((v) => pc(v / T)).join(";")}" calcMode="spline" keySplines="${s.join(";")}"`, K = { move: keys(moveT, moveS), turn: `keyTimes="${turnT.map((v) => pc(v / T)).join(";")}"` };
  const body = Array.from({ length: count }, (_, i) => {
    const d = rnd() * spread, spot = routes.map((r) => r[i]), xy = spot.map(([x, y]) => `${n(x)} ${n(y)}`), turn = spot.map(([x, y], s) => { const [px, py] = spot.at(s - 1); return Math.round((((Math.atan2(y - py, x - px) * 180) / Math.PI + 127 + 540) % 360) - 180); }), from = `${n((rnd() - 0.5) * w * 2 + w / 2, 0)} ${n(rnd() < 0.5 ? -50 - rnd() * 180 : h + 40 + rnd() * 180, 0)}`;
    const moves = [xy[last]], turns = [0], tones = spot.map((q) => (q[2] === WHITE ? "#fff" : q[2])), painted = tones.some((c) => c !== tones[0]);
    xy.forEach((p, s) => { if (s) { moves.push(xy[s - 1]); turns.push(0); } moves.push(xy.at(s - 1), p); turns.push(turn[s], turn[s], 0); }); moves.push(xy[last]); turns.push(0);
    return `<use href="#i" class="d" style="--p:${n(spot[0][0])}px,${n(spot[0][1])}px" fill="${tones[0]}" transform="translate(${xy[0]})"><animateTransform attributeName="transform" type="translate" ${loop(d)} ${K.move} values="${moves.join(";")}"/><animateTransform attributeName="transform" type="rotate" additive="sum" ${loop(d)} ${K.turn} values="${turns.join(";")}"/>${painted ? `<animate attributeName="fill" ${loop(d)} calcMode="discrete" keyTimes="0;${at.map((c) => pc((c + 0.5) / T)).join(";")}" values="${tones[last]};${tones.join(";")}"/>` : ""}${enter ? `<animateTransform attributeName="transform" type="translate" dur="${n(1.05 + d * 1.5, 2)}s" begin="0s" calcMode="spline" keyTimes="0;1" keySplines=".2 .7 .3 1" values="${from};${xy[0]}"/>` : ""}</use>`;
  }).join("");
  film.defs.push(`<path id="i" d="M-7.500-9.500l6.400 19 3.100-7.800L10.100-1.500z" transform="scale(${n(size, 3)})"/>`);
  return { body, css: `.d{transform:translate(var(--p))!important;fill:#fff!important}` };
}
