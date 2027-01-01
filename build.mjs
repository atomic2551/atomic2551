// The pictures and pages of the profile in three languages. Change a word or a number in src/, run `node build.mjs` and commit; nothing has to be installed.
//   src/hero.mjs, src/tests.mjs, src/farewell.mjs   the opening, the calendar of tests, the ending
//   src/projects/*.mjs                              one file per project
//   src/pages.mjs                                   the text of README.md, README.uz.md and README.ru.md
//   src/kit.mjs                                     letters, cursors and timed movement for all of them
import fs from "node:fs";
import { farewell } from "./src/farewell.mjs";
import { hero } from "./src/hero.mjs";
import { speech } from "./src/kit.mjs";
import { readme } from "./src/pages.mjs";
import { archivision } from "./src/projects/archivision.mjs";
import { kernella } from "./src/projects/kernella.mjs";
import { lastSignal } from "./src/projects/last-signal.mjs";
import { nazoratchi } from "./src/projects/nazoratchi.mjs";
import { pulimKetdi } from "./src/projects/pulim-ketdi.mjs";
import { qalqon } from "./src/projects/qalqon.mjs";
import { savdo } from "./src/projects/savdo.mjs";
import { sayroq } from "./src/projects/sayroq.mjs";
import { soc } from "./src/projects/soc.mjs";
import { yotoqxona } from "./src/projects/yotoqxona.mjs";
import { tests } from "./src/tests.mjs";

/** name of the file → drawing; "-phone" is the tall version for narrow screens */
const PICTURES = {
  hero, "hero-phone": () => hero(true), archivision, "archivision-phone": () => archivision(true), soc, "soc-phone": () => soc(true), tests, "tests-phone": () => tests(true), farewell, "farewell-phone": () => farewell(true),
  "last-signal": lastSignal, kernella, sayroq, nazoratchi, yotoqxona, savdo, qalqon, "pulim-ketdi": pulimKetdi,
};

/** stops the build when a picture would be broken on the page */
function check(name, svg) {
  const wrong = svg.match(/NaN|undefined|Infinity|\[object/); if (wrong) throw new Error(`${name}: ${wrong[0]} at …${svg.slice(wrong.index - 80, wrong.index + 40)}`);
  for (const [, times, values] of svg.matchAll(/keyTimes="([^"]+)" values="([^"]+)"/g)) { const t = times.split(";").map(Number); if (t[0] !== 0 || t.at(-1) > 1 || t.some((v, i) => i && v < t[i - 1]) || t.length !== values.split(";").length) throw new Error(`${name}: bad timing ${times}`); }
}

const only = process.argv[2];
for (const [now, lang] of ["en", "uz", "ru"].entries()) {
  speech.now = now; fs.mkdirSync(`assets/${lang}`, { recursive: true }); let sum = 0;
  for (const [name, draw] of Object.entries(PICTURES)) { if (only && !name.startsWith(only)) continue; const svg = draw(); check(`${lang}/${name}`, svg); fs.writeFileSync(`assets/${lang}/${name}.svg`, svg); sum += svg.length; }
  console.log(lang, `${(sum / 1024).toFixed(0)} KB`);
}
// the pages are written last and may show only pictures that exist
for (const now of [0, 1, 2]) { speech.now = now; const [file, text] = readme(); for (const [, picture] of text.matchAll(/main\/(assets\/[\w/-]+\.svg)/g)) if (!fs.existsSync(picture)) throw new Error(`${file} shows ${picture}, but it does not exist`); check(file, text); fs.writeFileSync(file, text); }
