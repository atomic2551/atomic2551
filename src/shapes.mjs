// What the crowd of cursors turns into. A shape is a pile of layers on a field of 400 × 400, the upper layer first: [colour, is this point inside?]
import fs from "node:fs";
import { AMBER, CORAL, MINT, rings, SKY, WHITE } from "./kit.mjs";
const FONTS = JSON.parse(fs.readFileSync(new URL("./glyphs.json", import.meta.url)));

const box = (x, y, w, h, r = 4) => (u, v) => { const a = Math.max(x + r - u, u - (x + w - r), 0), b = Math.max(y + r - v, v - (y + h - r), 0); return a * a + b * b <= r * r; };
const disc = (x, y, r, k = 1) => (u, v) => Math.hypot(u - x, (v - y) / k) <= r;
const line = (x1, y1, x2, y2, half) => (u, v) => { const dx = x2 - x1, dy = y2 - y1, k = Math.min(1, Math.max(0, ((u - x1) * dx + (v - y1) * dy) / (dx * dx + dy * dy))); return Math.hypot(u - x1 - k * dx, v - y1 - k * dy) <= half; };
const arc = (x, y, r, half, from = -180, to = 180) => (u, v) => { const a = (Math.atan2(v - y, u - x) * 180) / Math.PI; return Math.abs(Math.hypot(u - x, v - y) - r) <= half && a >= from && a <= to; };
const poly = (...p) => (u, v) => { let odd = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [a, b] = p[i], [c, d] = p[j]; if (b > v !== d > v && u < ((c - a) * (v - b)) / (d - b) + a) odd = !odd; } return odd; };
const any = (...f) => (u, v) => f.some((q) => q(u, v)), but = (f, ...no) => (u, v) => f(u, v) && !no.some((q) => q(u, v));
const turn = (f, x, y, deg, dx = 0, dy = 0) => { const a = (-deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return (u, v) => { const p = u - x - dx, q = v - y - dy; return f(x + p * c - q * s, y + p * s + q * c); }; };

/** a word as a shape: width and height of the field, size of the letters, left end and baseline of the line */
export function word(s, size, x, y, color = () => WHITE) {
  const { g, k } = FONTS.b, letters = []; let at = 0, prev = "";
  for (const ch of s) { at += k[prev + ch] || 0; letters.push([ch, at, rings(g[ch][1]).map((r) => r.map(([u, v]) => [x + ((at + u) * size) / 1000, y + (v * size) / 1000]))]); at += g[ch][0] - 22; prev = ch; }
  const layers = letters.map(([ch, , rs], i) => [color(i, ch), (u, v) => rs.reduce((odd, r) => odd !== poly(...r)(u, v), false)]);
  return Object.assign(layers, { width: (at * size) / 1000 });
}

const maskHoles = any(turn(disc(154, 166, 34, 0.66), 154, 166, 12), turn(disc(246, 166, 34, 0.66), 246, 166, -12), arc(200, 200, 72, 14, 22, 158));
const PLATE = "#ffd86b", MEAT = "#d98a5f";
const wave = (y, half, phase) => (u, v) => Math.abs(v - y - 6 * Math.sin(u * 0.05 + phase)) < half;
export const SHAPES = {
  house: [
    [AMBER, box(172, 262, 56, 108)], [SKY, any(box(92, 212, 60, 54), box(248, 212, 60, 54))], [CORAL, any(poly([200, 26], [388, 184], [12, 184]), box(292, 48, 36, 90))],
    [WHITE, box(56, 190, 288, 180)], [MINT, box(0, 380, 400, 17)],
  ],
  // the radio tower of the island
  tower: [
    [CORAL, disc(200, 124, 22)], [MINT, any(arc(200, 124, 62, 11, -154, -26), arc(200, 124, 104, 11, -150, -30), arc(200, 124, 146, 11, -146, -34))],
    [WHITE, any(line(192, 150, 140, 312, 11), line(208, 150, 260, 312, 11), line(184, 206, 232, 246, 8), line(216, 206, 168, 246, 8), line(160, 262, 240, 262, 8), line(158, 268, 244, 308, 8), line(242, 268, 156, 308, 8))],
    [AMBER, (u, v) => v > 312 && v < 340 && Math.abs(u - 200) < 110 + (v - 312) * 1.2], [SKY, any(wave(352, 9, 0), wave(374, 9, 2), wave(395, 8, 4))],
  ],
  // a knight on its square of the board
  knight: [
    [AMBER, any(box(96, 296, 208, 30, 10), box(118, 268, 164, 22, 8))],
    [WHITE, but(poly([134, 262], [136, 236], [152, 208], [178, 182], [190, 164], [172, 166], [150, 180], [126, 196], [104, 198], [84, 184], [78, 162], [88, 140], [108, 118], [122, 92], [128, 68], [142, 48], [146, 12], [172, 40], [186, 6], [206, 46], [242, 62], [270, 94], [288, 136], [292, 180], [288, 226], [276, 262]), disc(152, 92, 12))],
    [SKY, (u, v) => v > 334 && v < 398 && Math.floor((u + (v - 366) * 0) / 50) % 2 === (v < 366 ? 0 : 1)], [WHITE, (u, v) => v > 334 && v < 398 && Math.floor(u / 50) % 2 === (v < 366 ? 1 : 0)],
  ],
  burger: [
    [WHITE, any(disc(138, 92, 10), disc(196, 66, 10), disc(254, 92, 10), disc(168, 124, 10), disc(228, 124, 10), disc(290, 130, 10), disc(106, 132, 10))], [AMBER, but(disc(200, 156, 158, 0.78), box(0, 156, 400, 240, 0))],
    [MINT, (u, v) => u > 30 && u < 370 && Math.abs(v - 180 - 6 * Math.sin(u * 0.09)) < 15], [CORAL, box(50, 204, 300, 24, 10)], [PLATE, any(box(42, 234, 316, 20, 3), poly([90, 250], [170, 250], [130, 286]), poly([232, 250], [312, 250], [272, 286]))], [MEAT, box(46, 262, 308, 44, 20)], [AMBER, box(54, 314, 292, 60, 22)],
  ],
  // the lens stops on the bad line of the journal
  lens: [
    [CORAL, box(92, 142, 144, 40, 6)], [AMBER, any(arc(164, 163, 118, 23), line(262, 262, 352, 352, 29))], [WHITE, but(any(box(4, 8, 360, 30, 8), box(4, 76, 392, 30, 8), box(4, 212, 392, 30, 8), box(4, 280, 300, 30, 8), box(4, 348, 260, 30, 8)), disc(164, 163, 152), line(262, 262, 352, 352, 48))],
    [SKY, but(box(4, 144, 392, 30, 6), disc(164, 163, 152))],
  ],
  card: [
    [WHITE, but(box(96, 40, 208, 316, 24), maskHoles)], [CORAL, maskHoles], [SKY, but(turn(box(96, 40, 208, 316, 24), 200, 360, -24, -18, 8), box(82, 26, 236, 344, 24))], [AMBER, but(turn(box(96, 40, 208, 316, 24), 200, 360, 24, 18, 8), box(82, 26, 236, 344, 24))],
  ],
};

/** a paper plane with its trail, on a field of 800 × 330 */
const wing = (...p) => poly(...p.map(([x, y]) => [x * 0.86 + 452, y * 0.86 - 18])), trail = (u) => 190 - 44 * Math.sin((u - 50) * 0.0125) + (u > 380 ? (u - 380) * 0.12 : 0);
export const PLANE = [[AMBER, wing([168, 252], [372, 52], [196, 288], [176, 366])], [WHITE, any(wing([14, 196], [372, 40], [148, 244]), wing([204, 276], [384, 52], [306, 352]))], [MINT, (u, v) => u > 20 && u < 540 && u % 64 < 44 && Math.abs(v - trail(u)) < 8 + u * 0.012]];

/** stands the crowd on a shape: count places [x, y, colour] in rows, as many as fit; returns them and the distance between two */
export function crowd(layers, count, w = 400, h = 400) {
  let step = Math.sqrt((w * h) / count), spots = [], low = step / 8, high = step;
  for (let i = 0; i < 26; i++) {
    step = (low + high) / 2; spots = [];
    for (let y = step / 2, row = 0; y < h; y += step * 0.92, row++) for (let x = row % 2 ? step : step / 2; x < w; x += step) { const hit = layers.find(([, f]) => f(x, y)); if (hit) spots.push([x, y, hit[0]]); }
    if (spots.length > count) low = step; else high = step;
  }
  while (spots.length > count) spots.splice(Math.floor(spots.length / 2), 1);
  return Object.assign(spots, { step });
}
