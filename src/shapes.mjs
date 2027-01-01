// What the crowd of cursors turns into. A shape is a pile of layers on a field of 400 × 400, the upper layer first:
// [colour, is this point inside?, what it does later: point → two more places]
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

const lift = (dx, dy, ex = dx, ey = dy) => (u, v) => [[u + dx, v + dy], [u + ex, v + ey]], zoom = (x, y, k, q = k) => (u, v) => [[x + (u - x) * k, y + (v - y) * k], [x + (u - x) * q, y + (v - y) * q]], spin = (x, y, deg) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), f = (u, v) => [x + (u - x) * c - (v - y) * s, y + (u - x) * s + (v - y) * c]; return (u, v) => [f(u, v), f(u, v)]; };
/** a wave that runs along a word of this width */
export const ripple = (width, high = 15) => (u, v) => [0.26, 0.74].map((at) => [u, v - high * Math.max(0, 1 - ((u / width - at) / 0.27) ** 2)]);

/** a word as a shape: height of the letters is 100, the line stands on 76 */
export function word(s, color = () => WHITE, act) {
  const { g, k } = FONTS.b, letters = []; let at = 0, prev = "";
  for (const ch of s) { at += k[prev + ch] || 0; const left = at; letters.push([ch, rings(g[ch][1]).map((r) => r.map(([u, v]) => [(left + u) / 10, 76 + v / 10]))]); at += g[ch][0] - 22; prev = ch; }
  return { w: at / 10, h: 80, layers: letters.map(([ch, rs], i) => [color(i, ch), (u, v) => rs.reduce((odd, r) => odd !== poly(...r)(u, v), false), act && ((u, v) => act(u, v, i, at / 10))]) };
}

const maskHoles = any(turn(disc(154, 166, 34, 0.66), 154, 166, 12), turn(disc(246, 166, 34, 0.66), 246, 166, -12), arc(200, 200, 72, 14, 22, 158));
const PLATE = "#ffd86b", MEAT = "#d98a5f", wave = (y, half, phase) => (u, v) => Math.abs(v - y - 6 * Math.sin(u * 0.05 + phase)) < half, flip = (u, v) => [[400 - u, v - 8], [400 - u, v - 8]], hop = (u, v) => [[u - 14 - (290 - v) * 0.07, v - 66], [u, 330 - (330 - v) * 0.95]];
export const SHAPES = {
  // the roof is lifted for a look inside, the door opens
  house: [
    [AMBER, box(172, 262, 56, 108), (u, v) => [[172 + (u - 172) * 0.3, v], [172 + (u - 172) * 0.3, v]]], [SKY, any(box(92, 212, 60, 54), box(248, 212, 60, 54))], [CORAL, any(poly([200, 26], [388, 184], [12, 184]), box(292, 48, 36, 90)), lift(0, -50, 0, -50)],
    [WHITE, box(56, 190, 288, 180)], [MINT, box(0, 380, 400, 17)],
  ],
  // the radio tower of the island sends and the sea moves
  tower: [
    [CORAL, disc(200, 124, 22), zoom(200, 124, 1.7, 0.7)], [MINT, any(arc(200, 124, 62, 11, -154, -26), arc(200, 124, 104, 11, -150, -30), arc(200, 124, 146, 11, -146, -34)), zoom(200, 124, 1.24, 0.8)],
    [WHITE, any(line(192, 150, 140, 312, 11), line(208, 150, 260, 312, 11), line(184, 206, 232, 246, 8), line(216, 206, 168, 246, 8), line(160, 262, 240, 262, 8), line(158, 268, 244, 308, 8), line(242, 268, 156, 308, 8))],
    [AMBER, (u, v) => v > 312 && v < 340 && Math.abs(u - 200) < 110 + (v - 312) * 1.2], [SKY, any(wave(352, 9, 0), wave(374, 9, 2), wave(395, 8, 4)), (u, v) => [[u + 16, v + 5 * Math.sin(u * 0.05)], [u - 16, v - 5 * Math.sin(u * 0.05)]]],
  ],
  // the knight jumps, its squares give way
  knight: [
    [AMBER, any(box(96, 296, 208, 30, 10), box(118, 268, 164, 22, 8)), hop],
    [WHITE, but(poly([134, 262], [136, 236], [152, 208], [178, 182], [190, 164], [172, 166], [150, 180], [126, 196], [104, 198], [84, 184], [78, 162], [88, 140], [108, 118], [122, 92], [128, 68], [142, 48], [146, 12], [172, 40], [186, 6], [206, 46], [242, 62], [270, 94], [288, 136], [292, 180], [288, 226], [276, 262]), disc(152, 92, 12)), hop],
    [SKY, (u, v) => v > 334 && v < 398 && Math.floor(u / 50) % 2 === (v < 366 ? 0 : 1), lift(0, 0, 0, 8)], [WHITE, (u, v) => v > 334 && v < 398 && Math.floor(u / 50) % 2 === (v < 366 ? 1 : 0), lift(0, 0, 0, 8)],
  ],
  // the burger comes apart into its recipe and closes again
  burger: [
    [WHITE, any(disc(138, 92, 10), disc(196, 66, 10), disc(254, 92, 10), disc(168, 124, 10), disc(228, 124, 10), disc(290, 130, 10), disc(106, 132, 10)), lift(0, -62)], [AMBER, but(disc(200, 156, 158, 0.78), box(0, 156, 400, 240, 0)), lift(0, -62)],
    [MINT, (u, v) => u > 30 && u < 370 && Math.abs(v - 180 - 6 * Math.sin(u * 0.09)) < 15, lift(0, -40)], [CORAL, box(50, 204, 300, 24, 10), lift(0, -20)], [PLATE, any(box(42, 234, 316, 20, 3), poly([90, 250], [170, 250], [130, 286]), poly([232, 250], [312, 250], [272, 286])), lift(0, 0)], [MEAT, box(46, 262, 308, 44, 20), lift(0, 22)], [AMBER, box(54, 314, 292, 60, 22), lift(0, 44)],
  ],
  // the lens grows over the bad line, the line trembles
  lens: [
    [CORAL, box(92, 142, 144, 40, 6), lift(16, 0, -16, 0)], [AMBER, any(arc(164, 163, 118, 23), line(262, 262, 352, 352, 29)), zoom(164, 163, 1.13, 0.95)], [WHITE, but(any(box(4, 8, 360, 30, 8), box(4, 76, 392, 30, 8), box(4, 212, 392, 30, 8), box(4, 280, 300, 30, 8), box(4, 348, 260, 30, 8)), disc(164, 163, 152), line(262, 262, 352, 352, 48))],
    [SKY, but(box(4, 144, 392, 30, 6), disc(164, 163, 152))],
  ],
  // the card turns over, the other two open like a fan
  card: [
    [WHITE, but(box(96, 40, 208, 316, 24), maskHoles), flip], [CORAL, maskHoles, flip], [SKY, but(turn(box(96, 40, 208, 316, 24), 200, 360, -24, -18, 8), box(82, 26, 236, 344, 24)), spin(200, 380, -13)], [AMBER, but(turn(box(96, 40, 208, 316, 24), 200, 360, 24, 18, 8), box(82, 26, 236, 344, 24)), spin(200, 380, 13)],
  ],
};

/** a paper plane with its trail on a field of 800 × 330; at the end it flies away */
const wing = (...p) => poly(...p.map(([x, y]) => [x * 0.86 + 452, y * 0.86 - 18])), trail = (u) => 190 - 44 * Math.sin((u - 50) * 0.0125) + (u > 380 ? (u - 380) * 0.12 : 0), off = (u, v) => [[u - 22, v + 20], [u + 620, v - 430]];
export const PLANE = { w: 800, h: 330, gone: true, layers: [[AMBER, wing([168, 252], [372, 52], [196, 288], [176, 366]), off], [WHITE, any(wing([14, 196], [372, 40], [148, 244]), wing([204, 276], [384, 52], [306, 352])), off], [MINT, (u, v) => u > 20 && u < 540 && u % 64 < 44 && Math.abs(v - trail(u)) < 8 + u * 0.012, (u, v) => [[u + 24, v], [u + 760, v - 430]]]] };

/** stands the crowd on a shape: cursors in rows, `gap` pixels apart, the shape as large as `count` of them (and `max`) allow.
 *  Every cursor gets [x, y, colour, place one, place two] around the middle of the shape, in whole pixels */
export function stand({ layers, w = 400, h = 400, gone = false }, count, gap, max) {
  const rows = Math.round(gap * 0.92), fill = (k) => { const list = []; for (let y = rows / 2 - (h * k) / 2, r = 0; y < (h * k) / 2; y += rows, r++) for (let x = (r % 2 ? gap : gap / 2) - (w * k) / 2; x < (w * k) / 2; x += gap) { const u = x / k + w / 2, v = y / k + h / 2, hit = layers.find(([, f]) => f(u, v)); if (hit) list.push([x, y, hit[0], ...(hit[2] ? hit[2](u, v).map(([a, b]) => [(a - w / 2) * k, (b - h / 2) * k]) : [[x, y], [x, y]])]); } return list; };
  let low = max / 4, high = max, list = fill(max); if (list.length > count) { for (let i = 0; i < 18; i++) { const mid = (low + high) / 2; if (fill(mid).length > count) high = mid; else low = mid; } list = fill(low); }
  return Object.assign(list, { gone });
}
