// Sayroq: one Uzbek sentence turns into five languages, and a knight keeps jumping round the board.
import fs from "node:fs";
import { card, TRY } from "../card.mjs";
import { AMBER, Film, MINT, n, WHITE } from "../kit.mjs";
const faces = JSON.parse(fs.readFileSync(new URL("../art/faces.json", import.meta.url)));
const TONE = { 1: "#ffdf9e", 2: "#bfe8c9", 3: "#bcdcff" }, UZBEK = [["Menga", 1], ["yordam", 2], ["kerak", 3]];
const LESSONS = [
  ["en", ["English, with Zuhra", "Inglizcha, Zuhra bilan", "Английский, с Зухрой"], [["I", 1], ["need", 3], ["help", 2]]], ["ru", ["Russian, with Sanjar", "Ruscha, Sanjar bilan", "Русский, с Санжаром"], [["Мне", 1], ["нужна", 3], ["помощь", 2]]], ["ko", ["Korean, with Bobur", "Koreyscha, Bobur bilan", "Корейский, с Бобуром"], [["저는", 1], ["도움이", 2], ["필요해요", 3]]],
  ["de", ["German, with Madina", "Nemischa, Madina bilan", "Немецкий, с Мадиной"], [["Ich", 1], ["brauche", 3], ["Hilfe", 2]]], ["tr", ["Turkish, with Karima buvi", "Turkcha, Karima buvi bilan", "Турецкий, с бабушкой Каримой"], [["Bana", 1], ["yardım", 2], ["lazım", 3]]],
];

export function sayroq() {
  const L = 3, f = new Film(L * LESSONS.length, 1.85, 1.85), tile = (word, role) => { const t = f.text(word, 11, 23.5, 16.5, { f: "b", fill: "#0b2530", track: 0 }), w = t.width + 22; return { w, body: `<rect y="2.500" width="${n(w)}" height="34" rx="9" fill="#06245a" fill-opacity=".45"/><rect width="${n(w)}" height="34" rx="9" fill="${TONE[role]}"/>${t}` }; };
  const row = (words, x) => words.map(([word, role]) => { const t = tile(word, role), at = x; x += t.w + 7; return { ...t, role, x: at }; }), left = 138, top = 62, low = 148, home = row(UZBEK, left);

  // the board: a knight visits the eight outer squares and comes home
  const S = 29, bx = 26, by = 124, ring = [[0, 0], [2, 1], [0, 2], [1, 0], [2, 2], [0, 1], [2, 0], [1, 2], [0, 0]], step = f.T / 8, at = ([c, r]) => ({ x: bx + S * (c + 0.5), y: by + S * (r + 0.5) });
  const board = Array.from({ length: 9 }, (_, i) => `<path d="M${bx + (i % 3) * S} ${by + Math.floor(i / 3) * S}h${S}v${S}h-${S}z" fill="${i % 2 ? "#2f63b6" : "#cfe0fb"}"/>`).join("");
  const horse = `<path transform="scale(.078) translate(-196 -205)" d="M134 262L136 236 152 208 178 182 190 164 172 166 150 180 126 196 104 198 84 184 78 162 88 140 108 118 122 92 128 68 142 48 146 12 172 40 186 6 206 46 242 62 270 94 288 136 292 180 288 226 276 262 276 290 312 320V352H88V320L134 290z" fill="#0b2530" stroke="#fff" stroke-width="22" stroke-linejoin="round" paint-order="stroke"/>`;
  const knight = f.act(ring.flatMap((p, i) => (i === 8 ? [[f.T, at(p)]] : [[i * step, at(p), "line"], [(i + 1) * step - 0.45, at(p), "io"]])), f.act([[0, { y: 0 }], [step - 0.45, { y: 0 }, "out"], [step - 0.22, { y: -15 }, "in"], [step, { y: 0 }]], horse, { T: step }));

  const lessons = LESSONS.map(([id, title, words], k) => {
    const c = k * L, end = c + L - 0.28, list = row(words, left), last = list.at(-1), fades = [[end, { o: 1 }, "io"], [end + 0.25, { o: 0 }]];
    const fly = list.map((t, i) => { const from = home.find((q) => q.role === t.role), go = c + 0.35 + i * 0.16; return [go, { x: from.x, y: low }, { x: t.x, y: top }, t]; });
    const tiles = fly.map(([go, a, b, t]) => f.act([[0, { ...a, o: 0 }], [go - 0.12, { ...a, o: 0 }], [go, { o: 1 }, "io"], [go + 0.62, b], ...fades], t.body)).join(""), [go, a, b, t] = fly.find(([, , , q]) => q.role === 3), grip = { x: t.w - 12, y: 20 };
    const hand = f.act([[0, { x: a.x + 120, y: a.y + 60, o: 0 }], [go - 0.35, { o: 0 }], [go - 0.3, { o: 1 }, "io"], [go, { x: a.x + grip.x, y: a.y + grip.y }, "io"], [go + 0.62, { x: b.x + grip.x, y: b.y + grip.y }, "line"], [go + 0.95, {}, "io"], [go + 1.45, { x: 396, y: 196, o: 1 }], [go + 1.6, { o: 0 }]], f.cursor(AMBER, { size: 27, edge: "#1e1400" }));
    const ok = f.act([[0, { s: 0.01, o: 0 }], [c + 1.45, { s: 0.01, o: 0 }], [c + 1.46, { o: 1 }, "out"], [c + 1.65, { s: 1.2 }, "io"], [c + 1.8, { s: 1 }], ...fades], `<circle r="12" fill="${MINT}"/><path d="M-5.500 .5l4 4 7.500-8.500" fill="none" stroke="#0b3b22" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>`);
    const face = f.act([[0, { s: k ? 0.8 : 1, o: k ? 0 : 1 }], ...(k ? [[c - 0.1, { s: 0.8, o: 0 }, "out"], [c + 0.25, { s: 1, o: 1 }]] : []), [c + L - 0.1, { o: 1, s: 1 }], ...(k < 4 ? [[c + L + 0.25, { o: 0 }]] : [])], `<image href="${faces[id]}" x="-44" y="-44" width="88" height="88" clip-path="url(#face)"/>`);
    const voice = [0, 1].map((i) => f.act([[0, { o: 0 }], ...[0, 0.55].flatMap((again) => [[c + 1.4 + again + i * 0.14, { o: 0 }, "out"], [c + 1.55 + again + i * 0.14, { o: 0.95 }, "in"], [c + 1.9 + again + i * 0.14, { o: 0 }]])], `<path d="M${n(54 * Math.cos(0.3) + i * 6)} ${n(-16 - i * 3)}q6 ${16 + i * 3} 0 ${32 + i * 6}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`)).join("");
    return [f.act([[0, { o: k ? 0 : 1 }], [c, { o: k ? 0 : 1 }], [c + 0.25, { o: 1 }], ...fades], f.text(title, left, 41, 16.3)), tiles, `<g transform="translate(${n(Math.min(last.x + last.w + 18, 402))} 79)">${ok}</g>`, face, hand, voice];
  });
  const scene = `<circle cx="70" cy="66" r="50" fill="#fff"/><g transform="translate(70 66)">${lessons.map((l) => l[3] + l[5]).join("")}</g>${board}${lessons.map((l) => l[0]).join("")}${home.map((t) => `<g transform="translate(${n(t.x)} ${low})">${t.body}</g>`).join("")}${f.text(["The same words in Uzbek", "Xuddi shu so‘zlar o‘zbekchada", "Те же слова по-узбекски"], left, low + 55, 14.5, { fill: "#cfe0fb" })}${lessons.map((l) => l[1] + l[2]).join("")}${knight}${lessons.map((l) => l[4]).join("")}`;
  return card(f, { name: "Sayroq", claim: ["Five languages taught straight from Uzbek, and chess. Lessons work offline.", "Besh tilni to‘g‘ridan-to‘g‘ri o‘zbekchadan o‘rgatadi, yana shaxmat. Internetsiz ishlaydi.", "Пять языков сразу с узбекского и ещё шахматы. Уроки работают без интернета."], cta: TRY, paint: "#17468f", wip: true, scene, label: ["Sayroq: the Uzbek sentence for “I need help” is rebuilt word by word in English, Russian, Korean, German and Turkish while a chess knight jumps round its board.", "Sayroq: “Menga yordam kerak” gapi so‘zma-so‘z ingliz, rus, koreys, nemis va turk tilida qayta quriladi, yonida shaxmat oti sakrab yuradi.", "Sayroq: узбекская фраза «мне нужна помощь» слово за словом собирается по-английски, по-русски, по-корейски, по-немецки и по-турецки, рядом прыгает шахматный конь."], defs: '<clipPath id="face"><circle r="44"/></clipPath>' });
}
