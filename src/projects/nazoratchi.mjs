// Nazoratchi: one sale, and every ingredient leaves the stock by the recipe.
import fs from "node:fs";
import { card } from "../card.mjs";
import { AMBER, Film, MINT, n, WHITE } from "../kit.mjs";
const food = JSON.parse(fs.readFileSync(new URL("../art/food.json", import.meta.url)));
const sesame = [[40, 25, 20], [52, 23, -15], [63, 27, 30], [48, 32, 0], [30, 35, -25], [69, 35, 25], [58, 36, 10]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="2.400" ry="1.400" fill="#fff1d2" transform="rotate(${a} ${x} ${y})"/>`).join("");
/** the burger from the plate up: [row of the stock it comes from, middle of the layer, drawing] */
const LAYERS = [
  [0, 79, '<path d="M14 73h68v3a9 9 0 0 1-9 9H23a9 9 0 0 1-9-9z" fill="#e8a04a"/><path d="M15 80h66q-2 5-8 5H23q-6 0-8-5z" fill="#cf7f2c"/>'],
  [1, 68, '<rect x="11" y="62" width="74" height="12" rx="6" fill="#8d5233"/><rect x="14" y="69" width="68" height="5" rx="2.500" fill="#5d2f19" opacity=".6"/><g fill="#b87550"><circle cx="26" cy="66" r="1.400"/><circle cx="47" cy="65" r="1.600"/><circle cx="68" cy="66" r="1.400"/></g>'],
  [2, 62, '<path d="M12 58h72v3l-9 1-11 8-10-8H36l-7 5-7-5-10-1z" fill="#ffc936"/>'],
  [3, 55, '<rect x="15" y="52" width="66" height="7" rx="3.500" fill="#e5493d"/><rect x="19" y="53" width="40" height="2" rx="1" fill="#ff8d80" opacity=".8"/>'],
  [0, 34, '<rect x="17" y="48" width="27" height="5" rx="2.500" fill="#8ab84a"/><rect x="50" y="48" width="27" height="5" rx="2.500" fill="#8ab84a"/><path d="M12 46C12 27 27 19 48 19S84 27 84 46q0 3-3 3H15q-3 0-3-3z" fill="#e8a04a"/><path d="M84 46q0 3-3 3H15q-3 0-3-3 20 1 38-1T82 36q2 5 2 10z" fill="#cf7f2c" opacity=".55"/><ellipse cx="33" cy="28" rx="11" ry="4" fill="#f7ca84" opacity=".9" transform="rotate(-20 33 28)"/>' + sesame],
];
const STOCK = [["bun", "Buns", "12", "11", 0.92, 0.84], ["patty", "Patties", "14", "13", 0.96, 0.88], ["cheese-slice", "Cheese", "12", "11", 0.8, 0.72], ["tomato", "Tomatoes", "700 g", "670 g", 0.62, 0.55]];

export function nazoratchi() {
  const f = new Film(9.5, 4.8, 4.8), K = 2, ox = 14, oy = 10, sold = 0.75, start = (i) => sold + 0.35 + i * 0.44, rowY = (r) => 70 + r * 36, left = 226, right = 394;
  const burger = LAYERS.map(([r, y, art], i) => { const t = start(i), from = { x: (left + 12 - ox) / K - 48, y: (rowY(r) - 5 - oy) / K - y, s: 0.28 }; return `<g transform="translate(48 ${y})">${f.act([[0, { ...from, o: 0 }], [t - 0.01, { ...from, o: 0 }, "step"], [t, { o: 1 }, "io"], [t + 0.5, { x: 0, y: -6, s: 1.05 }, "in"], [t + 0.64, { y: 0, s: 1 }]], `<g transform="translate(-48 ${-y})">${art}</g>`)}</g>`; }).join("");
  const done = start(4) + 0.66, plate = '<ellipse cx="48" cy="87" rx="44" ry="5.500" fill="#4d1f0d"/><ellipse cx="48" cy="85.500" rx="44" ry="5" fill="#f3e3d6"/>';
  const whole = `<g transform="translate(${ox} ${oy})scale(${K})">${f.act([[0, { x: 0 }], [8.3, { x: 0 }, "in"], [9, { x: -120 }, "step"], [9.5, { x: 0 }]], plate + `<g transform="translate(48 85)">${f.act([[0, { sx: 1, sy: 1 }], [done, {}, "out"], [done + 0.12, { sx: 1.05, sy: 0.92 }, "io"], [done + 0.28, { sx: 0.98, sy: 1.04 }, "io"], [done + 0.42, { sx: 1, sy: 1 }]], `<g transform="translate(-48 -85)">${burger}</g>`)}</g>`)}</g>`;
  const rows = STOCK.map(([id, name, was, now, a, b], r) => {
    const y = rowY(r), uses = LAYERS.map((l, i) => [l[0], start(i)]).filter(([q]) => q === r).map(([, t]) => t), t = uses[0], back = 9.2, W = right - left - 32;
    return `<circle cx="${left + 12}" cy="${y - 5}" r="14" fill="#f3e3d6"/><g transform="translate(${left + 1} ${y - 16.5})scale(.23)">${food[id]}</g>` + f.text(name, left + 32, y - 3, 14.8) + f.act([[0, { o: 1 }, "step"], [t, { o: 0 }, "step"], [back, { o: 1 }]], f.text(was, right, y - 3, 14.8, { f: "b", anchor: "end", track: 0 })) + f.act([[0, { o: 0 }, "step"], [t, { o: 1 }, "step"], [back, { o: 0 }]], f.text(now, right, y - 3, 14.8, { f: "b", anchor: "end", track: 0, fill: AMBER })) +
      `<rect x="${left + 32}" y="${y + 4}" width="${W}" height="6" rx="3" fill="#fff" fill-opacity=".2"/><g transform="translate(${left + 32} ${y + 7})">${f.act([[0, { sx: a }], [t, { sx: a }, "out"], [t + 0.4, { sx: b }], [back, { sx: b }, "io"], [9.5, { sx: a }]], `<rect y="-3" width="${W}" height="6" rx="3" fill="${MINT}"/>`)}</g>`;
  }).join("");
  const label = f.text("Sell a cheeseburger", left + 84, 35.5, 15, { f: "b", fill: "#1e1400", anchor: "middle", track: -8 }), button = `<g transform="translate(${left + 84} 30)">${f.act([[0, { s: 1 }], [sold - 0.08, { s: 1 }, "io"], [sold, { s: 0.94 }, "out"], [sold + 0.25, { s: 1 }]], `<g transform="translate(${-left - 84} -30)"><rect x="${left}" y="12" width="168" height="36" rx="9" fill="${AMBER}"/>${label}</g>`)}</g>`;
  const hand = f.act([[0, { x: 300, y: 250 }, "io"], [sold - 0.1, { x: 368, y: 32 }], [sold + 0.3, {}, "io"], [sold + 1, { x: 404, y: 60 }], [8.4, {}, "io"], [9.5, { x: 300, y: 250 }]], f.cursor("#ffffff", { size: 27, edge: "#3a1606" }));
  const t = f.text("+26 276", 0, 0, 19, { f: "b", fill: "#0b3b22" }), u = f.text("profit, UZS", 0, 0, 14, { fill: "#0b3b22" }), w = t.width + u.width + 30, profit = `<g transform="translate(${n(112 - w / 2)} 12)">${f.act([[0, { y: 14, o: 0 }], [done + 0.3, { y: 14, o: 0 }, "out"], [done + 0.65, { y: 0, o: 1 }], [8.1, { o: 1 }, "io"], [8.4, { o: 0 }]], `<rect width="${n(w)}" height="32" rx="16" fill="${MINT}"/><g transform="translate(12 22.500)">${t}</g><g transform="translate(${n(18 + t.width)} 21.500)">${u}</g>`)}</g>`;
  return card(f, { name: "Nazoratchi", claim: "Stock control for cafés: sell a burger and the ingredients leave the stock by recipe.", cta: "Try it", paint: "#7f3417", scene: whole + button + rows + profit + hand, label: "Nazoratchi: one cheeseburger is sold, the bun, patty, cheese and tomato fly from the stock list to the plate, the numbers go down and the profit appears." });
}
