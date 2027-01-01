// The ending: the crowd says "rahmat" (thank you), the word becomes a name, the name becomes a letter to write.
import { AMBER, dice, Film, n, WHITE } from "./kit.mjs";
import { flock } from "./flock.mjs";
import { crowd, PLANE, word } from "./shapes.mjs";

export function farewell(tall = false) {
  const D = 4.4, T = D * 3, LEAD = 1.5, f = new Film(T, LEAD, LEAD), w = tall ? 418 : 846, h = tall ? 268 : 262, count = tall ? 250 : 360, wide = tall ? 376 : 778, cy = tall ? 118 : 110;
  const write = (s, width, color) => { const size = (100 * width) / word(s, 100, 0, 0).width, box = [Math.ceil(width), Math.ceil(size * 0.8)], list = crowd(word(s, size, 0, size * 0.76, color), count, ...box); return Object.assign(list.map(([x, y, c]) => [x + (w - width) / 2, y + cy - box[1] / 2, c]), { step: list.step }); };
  const name = write("RAHMATJON", wide, (i) => (i > 5 ? AMBER : WHITE)), thanks = write("RAHMAT", wide * 0.82, () => WHITE), raw = crowd(PLANE, count, 800, 330), k = Math.min(name.step / raw.step, (w - 40) / 800), plane = raw.map(([x, y, c]) => [w / 2 + (x - 400) * k, (tall ? cy : h / 2 + 8) + (y - 165) * k, c]);
  const { body, css } = flock(f, { places: [thanks, name, plane], at: [0, D, 2 * D], size: (name.step * 1.5) / 24, count, rnd: dice(31), w, h });
  const lines = ["“Rahmat” is Uzbek for “thank you”.", "My name begins with it.", "Write to me: Telegram @R_0126"].map((s, i) => { const side = i === 2 && !tall, t = f.text(s, side ? 44 : w / 2, h - 30, tall ? 18.5 : 21, { f: "b", anchor: side ? "start" : "middle", fill: i === 2 ? AMBER : WHITE, track: -10 }); return i ? f.show(i * D + 0.5, i === 2 ? T - 0.32 : (i + 1) * D, t, { dy: 10 }) : f.act([[0, { o: 0 }], [0.5, {}, "io"], [0.8, { o: 1 }], [D, {}, "io"], [D + 0.3, { o: 0 }]], t); }).join("");
  return f.svg(w, h, "Hundreds of cursors spell RAHMAT, which means thank you in Uzbek, then RAHMATJON, and turn into a paper plane: write to me on Telegram, @R_0126.", body + lines, { bg: "#0b3440", css });
}
