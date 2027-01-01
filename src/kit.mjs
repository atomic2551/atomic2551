// A small film studio for SVG: letters, cursors and timed movement. No packages, no scripts inside the pictures: GitHub allows only CSS there.
import fs from "node:fs";
const FONTS = JSON.parse(fs.readFileSync(new URL("./glyphs.json", import.meta.url)));

export const WHITE = "#ffffff", AMBER = "#ffb43a", SKY = "#8fe3ff", CORAL = "#ff9478", MINT = "#8fe3a8", INK = "#0b2530";
export const CREW = { architect: "#7fc4ff", developer: "#c9a7ff", tester: "#7fe0a8", designer: "#ff9cc4" };
/** the language of the pictures that are being drawn: 0 English, 1 Uzbek, 2 Russian; every text is written as [en, uz, ru] */
export const speech = { now: 0 };
export const say = (text) => (Array.isArray(text) ? text[speech.now] : text);
/** how a movement speeds up and slows down */
export const EASE = { io: ".6 0 .2 1", out: ".15 .8 .25 1", in: ".6 0 .9 .5", line: "0 0 1 1" };
export const n = (v, d = 1) => +v.toFixed(d);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** the outline of a letter as rings of points, in thousandths of its size */
export function rings(d) { const out = []; let x = 0, y = 0; for (const part of d.split("z")) { const v = part.match(/-?\d+/g)?.map(Number); if (!v) continue; x += v[0]; y += v[1]; let px = x, py = y; const ring = [[x, y]]; for (let i = 2; i < v.length; i += 2) ring.push([(px += v[i]), (py += v[i + 1])]); out.push(ring); } return out; }
/** leaves out the points that nobody can see at this size */
function thin(p, far) {
  const keep = new Set([0]), cut = (a, z) => { const [x1, y1] = p[a], [x2, y2] = p[z % p.length], len = Math.hypot(x2 - x1, y2 - y1); let m = 0, at = -1; for (let i = a + 1; i < z; i++) { const d = len < 1 ? Math.hypot(p[i][0] - x1, p[i][1] - y1) : Math.abs((p[i][0] - x1) * (y2 - y1) - (p[i][1] - y1) * (x2 - x1)) / len; if (d > m) { m = d; at = i; } } if (m > far) { keep.add(at); cut(a, at); cut(at, z); } };
  cut(0, p.length); return [...keep].sort((a, b) => a - b).map((i) => p[i]);
}
const cache = new Map();
/** letters are drawn on a coarser grid than they were traced on: the same look, half the file */
const grid = (size) => (size < 24 ? 4 : 2);
/** outline of one letter: its rings, written so that they can follow any pen position */
function letter(font, ch, size) {
  const g = grid(size), id = font + ch + g; if (cache.has(id)) return cache.get(id);
  const list = rings(FONTS[font].g[ch][1]).map((r) => (g > 1 ? thin(r, g * 0.65).map(([x, y]) => [Math.round(x / g), Math.round(y / g)]) : r)).filter((r) => r.length > 2).map((r) => { let [x, y] = r[0]; return [r[0], r.slice(1).filter(([a, b], i) => a !== (r[i][0]) || b !== r[i][1]).map(([a, b]) => { const s = `${a - x}${b - y < 0 ? "" : " "}${b - y}`; x = a; y = b; return s; }).join(" ").replace(/ -/g, "-")]; });
  cache.set(id, list); return list;
}
/** repeatable randomness: the same pictures on every build */
export const dice = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/** a part of a movement that never changes still has to take its place in the sum */
const fixed = (type, v, T, sum) => `<animateTransform attributeName="transform" type="${type}"${sum ? ' additive="sum"' : ""} dur="${T}s" repeatCount="indefinite" values="${v};${v}"/>`;

const BASE = { x: 0, y: 0, r: 0, s: 1, sx: 1, sy: 1, o: 1, dash: 0 };
const round = (v) => (typeof v === "number" ? n(v, 2) : v);
/** a share of the loop, without the leading zero */
export const pc = (k, d = 4) => `${n(k, d)}`.replace(/^0\./, ".");
/** one property over time: [[second, value, ease]] → an SMIL element; "step" jumps, the rest glides */
function track(attr, frames, T, lead, type = "", sum = false) {
  let list = frames.filter(([, v], i) => i === 0 || i === frames.length - 1 || v !== frames[i - 1][1] || v !== frames[i + 1][1]);
  if (list.every(([, v]) => v === list[0][1])) return "";
  const jumpy = list.every(([, v, e], i) => i === list.length - 1 || v === list[i + 1][1] || e === "step"), out = [];
  if (jumpy) { for (const q of list) if (!out.length || q[1] !== out.at(-1)[1]) out.push(q); list = out; }
  else { for (const [i, q] of list.entries()) { const p = list[i - 1]; if (p?.[2] === "step" && p[1] !== q[1]) out.push([q[0] - 0.0001 * T, p[1]]); out.push(q); } list = out; }
  const times = list.map(([t]) => pc(t / T)), splines = list.slice(0, -1).map(([, v, e], i) => (v === list[i + 1][1] ? EASE.line : EASE[e] || e || EASE.line));
  const mode = jumpy ? ' calcMode="discrete"' : splines.some((q) => q !== EASE.line) ? ` calcMode="spline" keySplines="${splines.join(";")}"` : "";
  return `<animate${type && "Transform"} attributeName="${attr}"${type && ` type="${type}"`}${sum ? ' additive="sum"' : ""} dur="${n(T, 2)}s"${lead ? ` begin="-${n(lead, 2)}s"` : ""} repeatCount="indefinite" keyTimes="${times.join(";")}" values="${list.map(([, v]) => v).join(";")}"${mode}/>`;
}

export class Film {
  /** seconds: length of the loop, poster: the moment shown to visitors who switched movement off, lead: seconds already gone at the start */
  constructor(seconds, poster, lead = 0) { Object.assign(this, { T: seconds, P: poster, lead, still: new Map(), defs: [] }); }

  /** moves `body` through frames [second, { x, y, r, s, sx, sy, o, dash, or any attribute }, ease]; what a frame leaves out stays as it was */
  act(frames, body, { T = this.T, lead = this.lead, attrs = "", tag = "g" } = {}) {
    const has = {}, full = []; let v = { ...BASE };
    for (const [, p] of frames) for (const k in p) { has[k] = true; v[k] ??= p[k]; if (BASE[k] === undefined) v[k] ??= p[k]; }
    for (const [t, p, e] of frames) { v = { ...v, ...p }; full.push([t, v, e]); }
    if (full[0][0] > 0) full.unshift([0, full[0][1]]); if (full.at(-1)[0] < T) full.push([T, full.at(-1)[1]]);
    const at = (((this.P - this.lead + lead) % T) + T) % T, j = Math.max(1, full.findIndex(([t]) => t >= at)), [a, b] = [full[j - 1], full[j]], k = b[0] > a[0] ? (at - a[0]) / (b[0] - a[0]) : 1, held = {};
    for (const q in v) held[q] = typeof a[1][q] !== "number" || a[2] === "step" ? a[1][q] : a[1][q] + (b[1][q] - a[1][q]) * k;
    const pick = (f) => full.map(([t, p, e]) => [t, f(p), e]), move = [], own = Object.keys(has).filter((q) => BASE[q] === undefined);
    const put = (on, type, f, css) => on && move.push([type, pick(f), f(held), css]);
    put(has.x || has.y, "translate", (p) => `${n(p.x)} ${n(p.y)}`, `translate(${n(held.x)}px,${n(held.y)}px)`); put(has.r, "rotate", (p) => `${n(p.r)}`, `rotate(${n(held.r)}deg)`); put(has.s || has.sx || has.sy, "scale", (p) => `${n(p.s * p.sx, 3)} ${n(p.s * p.sy, 3)}`, `scale(${n(held.s * held.sx, 3)},${n(held.s * held.sy, 3)})`);
    const plain = [...(has.o ? [["opacity", "o"]] : []), ...(has.dash ? [["stroke-dashoffset", "dash"]] : []), ...own.map((q) => [q, q])];
    const calm = (move.length ? `transform:${move.map((m) => m[3]).join(" ")}!important;` : "") + plain.filter(([q]) => q !== "d").map(([q, id]) => `${q}:${round(held[id])}!important;`).join(""); let name = this.still.get(calm); if (!name) this.still.set(calm, (name = "q" + this.still.size.toString(36)));
    const base = (move.length ? ` transform="${move.map((m) => `${m[0]}(${m[2]})`).join("")}"` : "") + plain.map(([q, id]) => ` ${q}="${round(held[id])}"`).join("");
    return `<${tag} class="${name}"${base}${attrs}>${move.map(([type, l], i) => track("transform", l, T, lead, type, i > 0) || (i || move.length > 1 ? fixed(type, l[0][1], T, i > 0) : "")).join("")}${plain.map(([q, id]) => track(q, pick((p) => round(p[id])), T, lead)).join("")}${body}</${tag}>`;
  }
  /** shows `body` only between two moments, with a soft edge */
  show(from, to, body, { dy = 0, dx = 0, soft = 0.3, ...rest } = {}) {
    const hidden = { o: 0, ...(dy ? { y: dy } : {}), ...(dx ? { x: dx } : {}) }, seen = { o: 1, ...(dy ? { y: 0 } : {}), ...(dx ? { x: 0 } : {}) };
    return this.act([[0, from <= 0 ? seen : hidden], ...(from > 0 ? [[from, hidden, "out"], [from + soft, seen]] : []), ...(to < (rest.T || this.T) ? [[to, seen, "io"], [to + Math.min(soft, 0.3), hidden]] : [])], body, rest);
  }
  /** a line that is drawn from its beginning to its end */
  draw(d, from, to, { stroke = WHITE, width = 2, gone = this.T, cap = "round", ease = "line", attrs = "" } = {}) {
    return this.act([[from, { dash: 1.02, o: 1 }, ease], [to, { dash: 0 }], ...(gone < this.T ? [[gone, { o: 1 }], [gone + 0.3, { o: 0 }]] : [])], `<path d="${d}" pathLength="1" stroke-dasharray="1 1.05" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="${cap}" stroke-linejoin="round"${attrs}/>`);
  }
  /** uncovers `body` (w × h from its corner x, y) step by step; stops = [[second, width], …] */
  uncover(stops, [x, y, w, h], body, smooth = false, opt = {}) {
    const id = "c" + this.defs.length, e = smooth ? "io" : "step"; this.defs.push(`<clipPath id="${id}"><path d="M${x} ${y}h${w}v${h}h${-w}z"/></clipPath>`);
    return this.act(stops.map(([t, k]) => [t, { x: n(k - w) }, e]), this.act(stops.map(([t, k]) => [t, { x: n(w - k) }, e]), body, opt), { ...opt, attrs: ` clip-path="url(#${id})"` });
  }

  /** lays out one line as a single path; f: m text, b bold, c code, h handwriting, k Korean */
  text(s, x, y, size, { f = "m", fill = WHITE, anchor = "start", track = f === "b" ? -22 : 0 } = {}) {
    s = say(s); let w = 0, prev = "", d = "", pen = [0, 0]; const xs = [0], g = grid(size);
    for (const ch of s) {
      const font = FONTS[f].g[ch] ? f : Object.keys(FONTS).find((q) => FONTS[q].g[ch]); if (!font) throw new Error(`no outline for "${ch}" in "${s}"`);
      w += FONTS[f].k[prev + ch] || 0; const adv = FONTS[font].g[ch][0], at = Math.round(w / g);
      for (const [[x, y], l] of letter(font, ch, size)) { d += `m${at + x - pen[0]} ${y - pen[1]}l${l}z`; pen = [at + x, y]; }
      w += adv + track; xs.push((w * size) / 1000); prev = ch;
    }
    w -= track; const width = (w * size) / 1000, left = anchor === "middle" ? x - width / 2 : anchor === "end" ? x - width : x;
    return Object.assign(new String(`<path transform="translate(${n(left)} ${n(y)})scale(${n((size * g) / 1000, 4)})" fill="${fill}" d="${d}"/>`), { width, left, xs: xs.map((q) => left + q) });
  }
  /** breaks a sentence into lines no wider than `max` and keeps the lines about equally long */
  lines(s, x, y, size, max, lead, opt = {}) {
    s = say(s); const fit = (wide) => { const rows = [""]; for (const word of s.split(" ")) { const next = rows.at(-1) ? rows.at(-1) + " " + word : word; if (rows.at(-1) && this.text(next, 0, 0, size, opt).width > wide) rows.push(word); else rows[rows.length - 1] = next; } return rows; };
    let rows = fit(max); for (let wide = max - 6; wide > max * 0.55; wide -= 6) { const next = fit(wide); if (next.length > rows.length) break; rows = next; }
    return Object.assign(new String(rows.map((r, i) => this.text(r, x, y + i * lead, size, opt)).join("")), { rows: rows.length });
  }

  /** a cursor of the crew; its tip is at 0 0 */
  cursor(color = AMBER, { size = 26, name = "", dark = color === AMBER, edge = "rgba(255,255,255,.9)", flip = false } = {}) {
    const k = size / 24, label = name && this.text(name, 0, 0, 13.5, { f: "b", fill: dark ? "#1e1400" : INK, track: 0 });
    return `<path d="M0 0l6.400 19 3.100-7.800L17.600 8z" transform="scale(${n(k, 3)})" fill="${color}" stroke="${edge}" stroke-width="${n(1.4 / k, 2)}" stroke-linejoin="round"/>` + (name ? `<g transform="translate(${n(flip ? -label.width - 12 : 15 * k)} ${n(19 * k)})"><path d="M4 0h${n(label.width + 12)}q9 0 9 9v5q0 9 -9 9H9q-9 0 -9 -9V4q0 -4 4 -4z" fill="${color}"/><g transform="translate(10 16.200)">${label}</g></g>` : "");
  }

  /** puts everything into one file */
  svg(w, h, label, body, { bg = INK, radius = 16, css = "", defs = "", edge = "" } = {}) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(say(label))}"><title>${esc(say(label))}</title><style>@media (prefers-reduced-motion:reduce){${[...this.still].map(([q, id]) => `.${id}{${q}}`).join("")}${css}}</style><defs><clipPath id="panel"><rect width="${w}" height="${h}" rx="${radius}"/></clipPath>${this.defs.join("")}${defs}</defs><g clip-path="url(#panel)"><path d="M0 0h${w}v${h}H0z" fill="${bg}"/>${body}</g>${edge ? `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${radius - 0.5}" fill="none" stroke="${edge}"/>` : ""}</svg>`;
  }
}
/** keeps numbers in a path short */
export const path = (strings, ...values) => strings.reduce((a, s, i) => a + s + (i < values.length ? (typeof values[i] === "number" ? n(values[i]) : values[i]) : ""), "");
