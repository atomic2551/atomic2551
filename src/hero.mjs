// The opening: a wish is typed, the crowd of cursors becomes the project that answers it.
import { AMBER, CREW, dice, Film, INK, n, WHITE } from "./kit.mjs";
import { flock } from "./flock.mjs";
import { crowd, SHAPES, word } from "./shapes.mjs";

const ME = { paint: "#0b3440", wish: "Who builds all this?", name: "Rahmatjon Boboqulov", claim: "I say what to build and check every result. A crew of AI agents does the typing." };
const WISHES = [
  { shape: "house", paint: "#1c3f58", wish: "Turn my drawing into a 3D house", kind: "Web app", name: "ArchiVision", claim: "A floor plan becomes a building you can walk through", tests: "85 tests passed" },
  { shape: "tower", paint: "#0c1a15", wish: "Make a game that keeps me awake", kind: "3D game for Windows", name: "LAST SIGNAL", claim: "A voice on 88.4 MHz asks for help. Will you answer?", tests: "73 checks passed" },
  { shape: "knight", paint: "#17468f", wish: "Teach my child languages and chess", kind: "Learning app, in progress", name: "Sayroq", claim: "Five languages taught straight from Uzbek, and chess", tests: "110 tests passed" },
  { shape: "burger", paint: "#7f3417", wish: "Count the stock in my café", kind: "Program for cafés", name: "Nazoratchi", claim: "Sell a burger and the stock updates itself", tests: "46 tests passed" },
  { shape: "lens", paint: "#12304a", wish: "Find out who got into my computer", kind: "Security tool", name: "AI SOC Analyzer", claim: "Shows where an attack began, with the evidence", tests: "594 tests passed" },
  { shape: "card", paint: "#43216f", wish: "Let’s play with friends on Telegram", kind: "Telegram games, in progress", name: "Kernella", claim: "Mafia for 20 players, duels and detective cases", tests: "783 tests passed" },
];
const D = 5.2, T = D * (WISHES.length + 1), LEAD = 1.7;

const WIDE = { w: 846, h: 440, count: 410, left: 36, claimMax: 330, kind: 92, name: [140, 46], claim: [176, 19, 26], log: [252, 27, 16], shape: [622, 184, 10.9, 322], me: { name: [66, 36], claim: [97, 18.5, 25], max: 760, word: [204, 772] }, bar: [133, 350, 580, 56, 20], foot: 428 };
const TALL = { w: 418, h: 580, count: 270, left: 26, claimMax: 366, kind: 48, name: [92, 42], claim: [124, 18.5, 25], log: [184, 26, 16], shape: [209, 344, 10.7, 262], me: { name: [70, 35.5], claim: [104, 18.5, 25], max: 300, word: [330, 372] }, bar: [18, 490, 382, 56, 16.8], foot: 0, tall: true };

export function hero(tall = false) {
  const o = tall ? TALL : WIDE, f = new Film(T, LEAD, LEAD), rnd = dice(11), { w, h, count, left } = o, [bx, by, bw, bh, bs] = o.bar, send = [bx + bw - bh / 2, by + bh / 2], scenes = [ME, ...WISHES];

  // ---- paint: every wish spreads its own colour from the button ----
  const wash = (paint, frames) => `<g transform="translate(${send.map((v) => n(v)).join(" ")})">${f.act(frames, `<circle r="10" fill="${paint}"/>`)}</g>`, far = Math.ceil(Math.hypot(w, h) / 10), off = { s: 0.001 }, on = { s: far };
  const washes = WISHES.map((q, i) => { const c = (i + 1) * D; return i === WISHES.length - 1 ? wash(q.paint, [[0, on], [0.8, on, "step"], [0.81, off], [c, off, "io"], [c + 0.8, on]]) : wash(q.paint, [[c, off, "io"], [c + 0.8, on], [c + D + 0.85, on, "step"], [c + D + 0.86, off]]); }).join("") + wash(ME.paint, [[0, off, "io"], [0.8, on], [0.95, on, "step"], [0.96, off]]);

  // ---- the crowd: each cursor knows its seven places ----
  const [sx, sy, gap] = o.shape, [wy, wx] = o.me.word, size = (100 * wx) / word("SALOM", 100, 0, 0).width, field = [Math.ceil(wx), Math.ceil(size * 0.8)];
  const places = [crowd(word("SALOM", size, 0, size * 0.76), count, ...field).map(([x, y, c]) => [x + (w - wx) / 2, y + wy - field[1] / 2, c]), ...WISHES.map((q) => { const list = crowd(SHAPES[q.shape], count), k = Math.min(gap / list.step, o.shape[3] / 400); return list.map(([x, y, c]) => [sx + (x - 200) * k, sy + (y - 200) * k, c]); })];
  const { body: dots, css } = flock(f, { places, at: scenes.map((_, i) => i * D), size: (gap * 1.5) / 24, count, rnd, w, h, enter: true });

  // ---- the words ----
  const line = (q, i) => {
    const c = i * D, from = c + 0.5, to = Math.min(c + D + 0.05, T - 0.32), put = (body, at, dx = -26) => (i ? f.show(from + at, to, body, { dx, soft: 0.45 }) : f.act([[0, { o: 0 }], [0.5, { o: 0 }, "out"], [0.9, { o: 1 }], [D + 0.05, { o: 1 }, "io"], [D + 0.3, { o: 0 }]], body)); if (!i) return put(f.text(q.name, left, o.me.name[0], o.me.name[1], { f: "b" }) + f.lines(q.claim, left, o.me.claim[0], o.me.claim[1], o.me.max, o.me.claim[2]), 0);
    const claim = f.lines(q.claim, left, o.claim[0], o.claim[1], o.claimMax, o.claim[2]), [ly, lead, ls] = o.log;
    return put(f.text(q.kind, left, o.kind, 17, { fill: AMBER }), 0) + put(f.text(q.name, left, o.name[0], o.name[1], { f: "b" }), 0.07) + put(claim, 0.16) + f.show(from + (tall ? 0.9 : 1.6), to, f.text(q.tests, left + 30 + tester, ly + (tall ? 0 : 2 * lead), ls), { dx: -10 });
  };
  // the crew reports: the same three lines for every project, so they are drawn once and repeat with every wish
  const [ly, lead, ls] = o.log, who = (s) => f.text(s, left + 24, 0, ls, { f: "b", track: -6 }), tester = who("AI tester").width;
  const log = [[CREW.architect, "AI architect", "plan ready"], [CREW.developer, "AI developer", "code written"], [CREW.tester, "AI tester", ""]].slice(tall ? 2 : 0).map(([color, name, what], j) => {
    const y = ly + j * lead, t = 1.25 + j * 0.42, a = who(name), fly = { x: send[0] - left, y: send[1] - y, o: 0 }, loop = { T: D };
    return f.act([[0, { x: 0, y: 0, o: 1 }, "io"], [0.3, { o: 0 }, "step"], [0.31, fly], [t - 0.42, fly, "out"], [t - 0.4, { o: 1 }, "io"], [t, { x: 0, y: 0 }], [D, {}]], `<g transform="translate(${left + 1} ${n(y - 13)})">${f.cursor(color, { size: 17 })}</g>`, loop) + `<g transform="translate(0 ${y})">${f.act([[0, { x: 0, o: 1 }, "io"], [0.3, { o: 0 }, "step"], [0.31, { x: -10 }], [t, {}, "out"], [t + 0.3, { x: 0, o: 1 }], [D, {}]], a + (what && f.text(what, left + 30 + a.width, 0, ls)), loop)}</g>`;
  }).join(""), crew = f.act([[0, { o: 0 }, "step"], [D + 0.4, { o: 1 }, "step"], [T, { o: 0 }]], log);

  // ---- the bar where the wish is typed ----
  const caret = [], typed = scenes.map((q, i) => { const s = f.text(q.wish, bx + 28, by + bh / 2 + bs * 0.35, bs, { fill: INK }), from = i * D - 1.25, per = 0.9 / q.wish.length, full = s.width + 4, wrap = (t) => (t < 0 ? t + T : t), stops = [...(i ? [] : [[0, full]]), [wrap((i + 1) * D - 1.34), 0], ...s.xs.map((x, j) => [wrap(from + j * per), x - bx - 28 + (j ? 1 : 0)])].sort((a, b) => a[0] - b[0]); caret.push(...s.xs.map((x, j) => [wrap(from + j * per), { x: n(x + 2) }, "step"])); return f.uncover(i ? [[0, 0], ...stops] : stops, [bx + 28, by + 6, n(full), bh - 12], s); }).join("");
  caret.sort((a, b) => a[0] - b[0]); const press = { s: 0.84 }, up = { s: 1 };
  const bar = `<path d="M${bx + bh / 2} ${by + 7}h${bw - bh}a${bh / 2} ${bh / 2} 0 0 1 0 ${bh}h${bh - bw}a${bh / 2} ${bh / 2} 0 0 1 0 ${-bh}z" fill="#001018" fill-opacity=".28"/><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="${bh / 2}" fill="#fff"/>${typed}${f.act([[0, caret.at(-1)[1], "step"], ...caret], f.act([[0, { o: 1 }, "step"], [0.5, { o: 0 }, "step"]], `<path d="M0 ${by + 17}v${bh - 34}" stroke="${INK}" stroke-width="2"/>`, { T: 1 }))}<g transform="translate(${n(send[0])} ${n(send[1])})">${f.act([[0, press, "out"], [0.3, up], [D - 0.1, up, "in"], [D, press]], `<circle r="${bh / 2 - 7}" fill="${AMBER}"/><path d="M-8 0H8M1.500-6.500L8 0 1.500 6.500" fill="none" stroke="#1e1400" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>`, { T: D })}</g>`;
  const rest = tall ? [-70, -64] : [34, -72], boss = `<g transform="translate(${n(send[0] - 2)} ${n(send[1] - 1)})">${f.act([[0, { x: 0, y: 0, s: 0.92 }, "out"], [0.16, { s: 1 }, "io"], [1, { x: rest[0], y: rest[1] }], [D - 1.3, { x: rest[0] + 8, y: rest[1] - 6 }, "io"], [D - 0.14, { x: 0, y: 0, s: 1 }, "in"], [D, { s: 0.92 }]], f.cursor(AMBER, { size: 32, name: "Rahmatjon", edge: "#1e1400", flip: tall }), { T: D })}</g>`;

  return f.svg(w, h, "Rahmatjon Boboqulov. A wish is typed, hundreds of cursors fly together and become the project that answers it: ArchiVision, LAST SIGNAL, Sayroq, Nazoratchi, AI SOC Analyzer, Kernella.", washes + dots + scenes.map(line).join("") + crew + bar + (o.foot ? `<g opacity=".8">${f.text("Click to type a wish of your own", w / 2, o.foot, 14.5, { anchor: "middle" })}</g>` : "") + boss, { bg: ME.paint, css });
}
