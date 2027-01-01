// Kernella: night falls, the town goes to sleep and everybody gets a role.
import fs from "node:fs";
import { card } from "../card.mjs";
import { AMBER, Film, n, SKY, WHITE } from "../kit.mjs";
const roles = JSON.parse(fs.readFileSync(new URL("../art/roles.json", import.meta.url)));
const DEALS = [[["don", "The Don"], ["detective", "Detective"], ["doctor", "Doctor"]], [["jester", "Jester"], ["knight", "Guard"], ["wolf", "Werewolf"]]];

export function kernella() {
  const f = new Film(12, 3.5, 3.5), W = 92, H = 126, cx = [72, 184, 296], top = 24, tilt = [-5, 0, 5];
  const stars = [[24, 30], [58, 14], [150, 12], [268, 16], [394, 96], [16, 96], [150, 150], [270, 148], [140, 40]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.3 : 2}" fill="#fff" opacity="${i % 2 ? 0.8 : 0.5}"/>`).join("");
  const moon = f.act([[0, { y: 46, o: 0.4 }, "out"], [2.6, { y: 0, o: 1 }], [11, { y: 0 }, "in"], [12, { y: 46, o: 0.4 }]], '<path transform="translate(126 -4)" d="M268 20a19 19 0 1 0 17 28a16 16 0 0 1-17-28z" fill="#fff0c9"/>');
  // the town: thirteen houses, the lights go out one by one
  let x = -6; const houses = [32, 27, 36, 29, 25, 34, 31, 27, 36, 29, 33, 27, 38, 30].map((w, i) => { const h = [44, 62, 36, 54, 70, 40, 60, 48, 38, 66, 46, 58, 40, 52][i], roof = i % 3 === 1 ? 0 : 13, left = x, y = 216 - h; x += w + 1.5; const off = 0.5 + ((i * 5) % 13) * 0.24, on = 10.6 + ((i * 7) % 13) * 0.07; return `<path d="M${n(left)} 218V${y}L${n(left + w / 2)} ${y - roof}L${n(left + w)} ${y}V218z" fill="#1c0c38"/>` + f.act([[0, { o: 1 }], [off, { o: 1 }, "io"], [off + 0.25, { o: 0.14 }], [on, { o: 0.14 }, "io"], [on + 0.2, { o: 1 }]], `<rect x="${n(left + w / 2 - 4)}" y="${y + 9}" width="8" height="10" rx="1.500" fill="${AMBER}"/>`); }).join("");
  const back = `<rect width="${W}" height="${H}" rx="10" fill="#fff"/><rect x="5" y="5" width="${W - 10}" height="${H - 10}" rx="6.500" fill="#43216f"/><path d="M5 30L30 5M5 62L62 5M5 94L87 12M16 121L87 50M48 121L87 82M78 121l9-9" stroke="#5a3390" stroke-width="5" fill="none"/><g transform="translate(34 44)scale(1.350)"><path d="M0 0l7.600 24.700 4.600-9.500L21.600 10.500z" fill="${AMBER}"/><path d="M18.500-2.500l9.300 3.700-4 1.900-1.900 4z" fill="#fff"/></g>`;
  const front = ([id, name]) => `<rect width="${W}" height="${H}" rx="10" fill="#fff"/><svg x="6" y="6" width="80" height="86" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice">${roles[id]}</svg>${f.text(name, W / 2, 113, 14.6, { f: "b", fill: "#2a1450", anchor: "middle", track: -12 })}`;
  const side = (frames, art) => `<g transform="translate(${W / 2} 0)">${f.act(frames, `<g transform="translate(${-W / 2} 0)"><rect x="3" y="6" width="${W}" height="${H}" rx="10" fill="#0d0420" opacity=".45"/>${art}</g>`)}</g>`, shut = { sx: 0.001 }, open = { sx: 1 };
  const cards = cx.map((c, j) => {
    const a = 1.55 + j * 0.5, b = 6.1 + j * 0.12, d = 7.1 + j * 0.5, deal = 0.15 + j * 0.28;
    const art = side([[0, open], [a, open, "in"], [a + 0.17, shut], [b + 0.17, shut, "out"], [b + 0.34, open], [d, open, "in"], [d + 0.17, shut], [11.98, shut, "step"], [12, open]], back) + side([[0, shut], [a + 0.17, shut, "out"], [a + 0.36, open], [b, open, "in"], [b + 0.17, shut]], front(DEALS[0][j])) + side([[0, shut], [d + 0.17, shut, "out"], [d + 0.36, open], [11.9, open, "step"], [12, shut]], front(DEALS[1][j]));
    const place = f.act([[0, { x: 209, y: 300, r: 40 }], [deal, {}, "out"], [deal + 0.75, { x: c, y: top + H / 2, r: tilt[j] }], [3.9 + j * 0.3, {}, "io"], [4.9 + j * 0.3, { y: top + H / 2 - 5 }, "io"], [5.9 + j * 0.1, { y: top + H / 2 }], [11.1 + (2 - j) * 0.1, {}, "in"], [11.7 + (2 - j) * 0.1, { x: 209, y: 300, r: -30 }]], `<g transform="translate(${-W / 2} ${-H / 2})">${art}</g>`);
    const grip = { x: c + 34, y: top + H - 16 }, hand = f.act([[0, { x: 250, y: 330 }], [deal, {}, "out"], [deal + 0.75, grip], [deal + 1, {}, "io"], [deal + 1.7, { x: c + 50, y: 250 }]], f.cursor([SKY, AMBER, WHITE][j], { size: 24, edge: "#1c0c38" }));
    return [place, hand];
  });
  const sky = `<path d="M0 0h418v218H0z" fill="url(#night)"/>${stars}${moon}`;
  return card(f, { name: "Kernella", claim: "Mafia for 20 players, duels, quizzes and detective cases, right inside Telegram.", cta: "Open the bot", paint: "#43216f", wip: true, scene: sky + houses + cards.map((c) => c[0]).join("") + cards.map((c) => c[1]).join(""), label: "Kernella: night falls over a small town, the windows go dark, three role cards are dealt and turned over: the Don, Detective and Doctor, then Jester, Guard and Werewolf.", defs: '<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1d0e3d"/><stop offset="1" stop-color="#6b3aa3"/></linearGradient>' });
}
