// The ending: the crowd says "rahmat" (thank you), the word becomes a name, the name becomes a letter that flies away.
import { AMBER, dice, Film, WHITE } from "./kit.mjs";
import { flock } from "./flock.mjs";
import { PLANE, ripple, stand, word } from "./shapes.mjs";
const LINES = [["“Rahmat” is Uzbek for “thank you”.", "Tashrifingiz uchun rahmat.", "«Рахмат» по-узбекски значит «спасибо»."], ["My name begins with it.", "Ismim ham shu so‘zdan boshlanadi.", "С этого слова начинается моё имя."], ["Write to me: Telegram @R_0126", "Menga yozing: Telegram @R_0126", "Напишите мне: Telegram @R_0126"]];

export function farewell(tall = false) {
  const D = 4.4, T = D * 3, LEAD = 1.5, f = new Film(T, LEAD, LEAD), w = tall ? 418 : 846, h = tall ? 268 : 262, count = tall ? 244 : 352, wide = tall ? 376 : 778, cy = tall ? 118 : 110, gap = tall ? 8 : 13;
  const name = word("RAHMATJON", (i) => (i > 5 ? AMBER : WHITE), (u, v, i) => (i < 6 ? [[u, v], [u, v]] : [[u, v - [20, 9, 0][i - 6]], [u, v - [0, 9, 20][i - 6]]])), thanks = word("RAHMAT", () => WHITE, (u, v, i, width) => ripple(width, 18)(u, v));
  const places = [stand(thanks, count, gap, (wide * 0.82) / thanks.w), stand(name, count, gap, wide / name.w), stand(PLANE, count, gap, Math.min((w - 40) / PLANE.w, (h - 8) / PLANE.h))], middle = [w / 2, cy];
  const { body, css } = flock(f, { places, to: [middle, middle, tall ? middle : [w / 2, h / 2 + 8]], at: [0, D, 2 * D], size: (gap * 1.5) / 24, count, rnd: dice(31), w, h, hub: middle.map(Math.round) });
  const lines = LINES.map((s, i) => { const side = i === 2 && !tall, t = f.text(s, side ? 44 : w / 2, h - 30, tall ? 18 : 21, { f: "b", anchor: side ? "start" : "middle", fill: i === 2 ? AMBER : WHITE, track: -10 }); return i ? f.show(i * D + 0.5, i === 2 ? T - 0.32 : (i + 1) * D, t, { dy: 10 }) : f.act([[0, { o: 0 }], [0.5, {}, "io"], [0.8, { o: 1 }], [D, {}, "io"], [D + 0.3, { o: 0 }]], t); }).join("");
  return f.svg(w, h, ["Hundreds of cursors spell RAHMAT, which means thank you in Uzbek, then RAHMATJON, and fly away as a paper plane. Write to me on Telegram: @R_0126.", "Yuzlab sichqoncha belgilari RAHMAT, keyin RAHMATJON deb yozadi va qog‘oz samolyot bo‘lib uchib ketadi. Menga yozing: Telegram @R_0126.", "Сотни курсоров пишут RAHMAT, затем RAHMATJON и улетают бумажным самолётиком. Напишите мне в Telegram: @R_0126."], body + lines, { bg: "#0b3440", css });
}
