// Pulim ketdi: half an hour after a scam, and the steps of the app ticked off in order.
import { card } from "../card.mjs";
import { AMBER, CORAL, Film, INK, MINT, n } from "../kit.mjs";
const STEPS = ["Turn off Wi-Fi and data", "Block your bank cards", "Check the last transfers", "Save the screenshots"];

export function pulimKetdi() {
  const f = new Film(12, 9, 9), cx = 94, cy = 106, R = 66, tick = (i) => 1.5 + i * 1.75, over = tick(3) + 0.6, back = 11.5, left = 186;
  const marks = Array.from({ length: 30 }, (_, i) => `<path transform="rotate(${i * 12})" d="M0-${R + 15}v${i % 5 ? 4 : 8}" stroke="#fff" stroke-opacity="${i % 5 ? 0.35 : 0.8}" stroke-width="2" stroke-linecap="round"/>`).join("");
  const arc = f.act([[0, { dash: 0, stroke: AMBER }], [0.4, {}, "line"], [over, { dash: 0.42 }, "step"], [over + 0.01, { stroke: MINT }], [back, { stroke: MINT }, "io"], [12, { dash: 0, stroke: AMBER }]], "", { tag: "circle", attrs: ` r="${R}" fill="none" stroke-width="12" pathLength="1" stroke-dasharray="1 1.05" stroke-linecap="butt"` });
  const count = 13, minutes = Array.from({ length: count }, (_, i) => { const t = 0.4 + (i * (over - 0.4)) / count, next = 0.4 + ((i + 1) * (over - 0.4)) / count; return f.act([[0, { o: i ? 0 : 1 }, "step"], ...(i ? [[t, { o: 1 }, "step"]] : []), ...(i < count - 1 ? [[next, { o: 0 }, "step"]] : []), [back + 0.35, { o: i ? 0 : 1 }]], f.text(String(30 - i), cx, cy + 11, 46, { f: "b", anchor: "middle" })); }).join("");
  const clock = `<g transform="translate(${cx} ${cy})">${marks}<g transform="rotate(-90)"><circle r="${R}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="12"/>${arc}</g></g>${minutes}${f.text("minutes left", cx, cy + 30, 13, { anchor: "middle", fill: "#cfe6e8" })}`;
  const rows = STEPS.map((s, i) => {
    const y = 42 + i * 43, t = tick(i), label = f.text(s, left + 32, y + 5.5, 15.6), undo = [[back, {}, "io"], [back + 0.3, { o: 0 }]];
    return `<circle cx="${left + 11}" cy="${y}" r="11" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/><g transform="translate(${left + 11} ${y})">${f.act([[0, { s: 0.01, o: 0 }], [t, { s: 0.01, o: 0 }, "step"], [t + 0.01, { o: 1 }, "out"], [t + 0.2, { s: 1.2 }, "io"], [t + 0.34, { s: 1 }], ...undo], `<circle r="12" fill="${MINT}"/>`)}</g>` +
      f.act([[0, { dash: 1.02, o: 1 }], [t + 0.12, {}, "out"], [t + 0.42, { dash: 0 }], ...undo.map(([a, b, e]) => [a, b, e])], `<path d="M${left + 5.500} ${y + 0.5}l4 4 7.500-8.500" fill="none" stroke="#0b3b22" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1.05"/>`) + f.act([[0, { o: 1 }], [t + 0.2, {}, "io"], [t + 0.5, { o: 0.66 }], [back, {}, "io"], [back + 0.3, { o: 1 }]], label);
  }).join("");
  const hand = f.act([[0, { x: 300, y: 236 }, "io"], ...STEPS.flatMap((_, i) => [[tick(i) - 0.12, { x: left + 13, y: 45 + i * 43 }], [tick(i) + 0.45, {}, "io"], [tick(i) + 0.95, { x: left + 40, y: 66 + i * 43 }, "io"]]), [over + 1.4, { x: 392, y: 190 }], [back, {}, "io"], [12, { x: 300, y: 236 }]], f.cursor("#fff", { size: 26, edge: INK }));
  return card(f, { name: "Pulim ketdi", claim: "“My money is gone”: what to do in the first 30 minutes after a scam. Works offline.", cta: "Open the app", paint: "#0d5861", wip: true, scene: clock + rows + hand, label: "Pulim ketdi: a clock counts the first thirty minutes after a scam while the steps are ticked off: turn off Wi-Fi and data, block the cards, check the last transfers, save the screenshots." });
}
