// The three pages: README.md in English, README.uz.md in Uzbek, README.ru.md in Russian. Every text is written as [en, uz, ru].
import { say, speech } from "./kit.mjs";
const ME = "atomic2551", FILES = ["README.md", "README.uz.md", "README.ru.md"], FOLDERS = ["en", "uz", "ru"], REPO = `https://github.com/${ME}/${ME}/blob/main/`, SITE = `https://${ME}.github.io/portfolio/`;
const repo = (name) => `https://github.com/${ME}/${name}`, site = (id = "") => SITE + ["en/", "", "ru/"][speech.now] + (id && "#" + id);

const INTRO = ["I build web, Android and Telegram apps and 3D games with AI coding agents: Claude Code and OpenAI Codex. I define the requirements and the architecture, review the code, test it and deploy it. My second track is security: I am learning SOC analysis and build tools for it.", "Claude Code va OpenAI Codex bilan veb, Android va Telegram ilovalar hamda 3D o‘yinlar quraman. Talab va arxitekturani o‘zim belgilayman, kodni tekshiraman, sinayman va ishga tushiraman. Ikkinchi yo‘nalishim xavfsizlik: SOC tahlilini o‘rganyapman va shu soha uchun dasturlar yasayapman.", "Делаю веб-, Android- и Telegram-приложения и 3D-игры вместе с AI-агентами Claude Code и OpenAI Codex. Сам определяю требования и архитектуру, проверяю код, тестирую и запускаю. Второе направление безопасность: изучаю работу SOC-аналитика и делаю для неё инструменты."];
const WORK = ["**Open to work:** full-time, part-time, internship or freelance. Remote, or in Karshi, Uzbekistan.", "**Ishga tayyorman:** to‘liq yoki yarim stavka, amaliyot, frilans. Masofadan yoki Qarshida.", "**Открыт к работе:** полная или частичная занятость, стажировка, фриланс. Удалённо или в Карши, Узбекистан."];
const DEMO = ["Live demo", "Jonli demo", "Живое демо"], TRY = ["Try it", "Sinash", "Попробовать"], ABOUT = ["about", "loyiha haqida", "о проекте"], CODE = ["code", "kodi", "код"], SHUT = ["private code", "kodi yopiq", "код закрыт"], GAME = ["Code and download", "Kodi va yuklab olish", "Код и загрузка"], DOING = ["in progress", "davom etmoqda", "в работе"];

/** picture, where it leads, what it shows to those who cannot see it */
const CARDS = {
  archivision: ["https://archivision-72hd.onrender.com/", ["ArchiVision: a floor plan is drawn, lies down and becomes an eight-storey building you can walk through.", "ArchiVision: reja chiziladi, yotadi va ichida yursa bo‘ladigan sakkiz qavatli binoga aylanadi.", "ArchiVision: план этажа чертится, ложится и становится восьмиэтажным зданием, по которому можно ходить."]],
  "last-signal": [repo("last-signal"), ["LAST SIGNAL I and II: a radio on a foggy island is tuned to 88.4 MHz and a voice asks for help.", "LAST SIGNAL I va II: tumanli orolda radio 88.4 MHz ga sozlanadi va bir ovoz yordam so‘raydi.", "LAST SIGNAL I и II: на туманном острове радио ловит 88.4 МГц, и голос просит о помощи."]],
  kernella: ["https://t.me/kernella_bot?start=play", ["Kernella: night falls over a town and the Mafia role cards are dealt and turned over.", "Kernella: shaharga tun tushadi, Mafiya rollari kartalari tarqatilib ochiladi.", "Kernella: над городом опускается ночь, раздают и открывают карты ролей Мафии."]],
  sayroq: [() => site("sayroq"), ["Sayroq: one Uzbek sentence is rebuilt in English, Russian, Korean, German and Turkish.", "Sayroq: bitta o‘zbekcha gap ingliz, rus, koreys, nemis va turk tilida qayta quriladi.", "Sayroq: одна узбекская фраза собирается на английском, русском, корейском, немецком и турецком."]],
  nazoratchi: [() => site("nazoratchi"), ["Nazoratchi: a cheeseburger is sold and its ingredients leave the stock.", "Nazoratchi: chizburger sotiladi va masalliqlari ombordan ayriladi.", "Nazoratchi: продан чизбургер, и его продукты списаны со склада."]],
  yotoqxona: [() => site("yotoqxona"), ["Mening Yotoqxonam: a student reports a leaking tap, the admin answers from another phone.", "Mening Yotoqxonam: talaba jo‘mrak oqayotganini yozadi, admin boshqa telefondan javob beradi.", "Mening Yotoqxonam: студент сообщает о протекающем кране, администратор отвечает с другого телефона."]],
  savdo: [() => site("savdo"), ["SAVDO HISOB: a messy paper debt book turns into a clear Android app.", "SAVDO HISOB: chalkash qarz daftari tushunarli Android ilovaga aylanadi.", "SAVDO HISOB: запутанная тетрадь долгов становится понятным Android-приложением."]],
  soc: ["https://ai-soc-analyzer-demo.onrender.com", ["AI SOC Analyzer: suspicious programs are joined into one incident that began with a Word document.", "AI SOC Analyzer: shubhali dasturlar Word hujjatidan boshlangan bitta hodisaga yig‘iladi.", "AI SOC Analyzer: подозрительные программы складываются в один инцидент, который начался с документа Word."]],
  qalqon: [() => site("qalqon"), ["QALQON: a scam message gets 100 of 100, an ordinary one gets 0.", "QALQON: firibgar xabar 100 dan 100 ball, oddiy xabar 0 ball oladi.", "QALQON: мошенническое сообщение получает 100 из 100, обычное 0."]],
  "pulim-ketdi": [`https://${ME}.github.io/pulim-ketdi/`, ["Pulim ketdi: the first thirty minutes after a scam, step by step.", "Pulim ketdi: firibgarlikdan keyingi birinchi o‘ttiz daqiqa, qadam-baqadam.", "Pulim ketdi: первые тридцать минут после обмана, шаг за шагом."]],
};
/** name, in progress?, built with, links [text, address] or plain words */
const LIST = [
  ["ArchiVision", 0, "React, TypeScript, Three.js, FastAPI, ezdxf, shapely, Docker", [[DEMO, "https://archivision-72hd.onrender.com/"], [ABOUT, repo("archivision-bim")]]],
  ["LAST SIGNAL", 0, ["Godot 4, GDScript, Python for music and effects", "Godot 4, GDScript, musiqa va effektlar uchun Python", "Godot 4, GDScript, Python для музыки и эффектов"], [[GAME, repo("last-signal")]]],
  ["LAST SIGNAL II", 0, ["Godot 4, GDScript, shaders", "Godot 4, GDScript, sheyderlar", "Godot 4, GDScript, шейдеры"], [[GAME, repo("last-signal-ii")]]],
  ["Kernella", 1, "Python, FastAPI, React, PostgreSQL, Redis, Gemini, Flutter, Docker", [[["Telegram bot", "Telegram bot", "Telegram-бот"], "https://t.me/kernella_bot?start=play"], [ABOUT, repo("kernella-showcase")]]],
  ["Sayroq", 1, "React, TypeScript, Capacitor, Node.js, Stockfish", [[TRY, () => site("sayroq")], SHUT]],
  ["Nazoratchi", 0, ["Node.js, SQLite, JavaScript without packages", "Node.js, SQLite, paketlarsiz JavaScript", "Node.js, SQLite, JavaScript без пакетов"], [[TRY, () => site("nazoratchi")], SHUT]],
  ["Mening Yotoqxonam", 0, "Kotlin, Jetpack Compose, Next.js, Supabase, PostgreSQL", [[TRY, () => site("yotoqxona")], [CODE, repo("Mening-Yotoqxonam")]]],
  ["SAVDO HISOB", 0, "Kotlin, Jetpack Compose, Room", [[["See it", "Ko‘rish", "Посмотреть"], () => site("savdo")], SHUT]],
  ["AI SOC Analyzer", 0, "Python, Windows Event Log, MITRE ATT&CK, SQLite, Ollama", [[DEMO, "https://ai-soc-analyzer-demo.onrender.com"], SHUT]],
  ["QALQON", 1, "Python, FastAPI, aiogram, PostgreSQL, Redis, Next.js", [[TRY, () => site("qalqon")], SHUT]],
  ["Pulim ketdi", 1, ["Next.js, TypeScript, offline PWA", "Next.js, TypeScript, oflayn PWA", "Next.js, TypeScript, офлайн-PWA"], [[["App", "Ilova", "Приложение"], `https://${ME}.github.io/pulim-ketdi/`], [CODE, repo("pulim-ketdi")]]],
  [["Buyer’s order page", "Xaridor kabineti", "Кабинет покупателя"], 0, "React, TypeScript, Vite", [[["Demo", "Demo", "Демо"], `https://${ME}.github.io/buyer-order-cabinet/`], [CODE, repo("buyer-order-cabinet")]]],
  ["Bulutli texnologiyalar", 0, "Flutter, FastAPI, SQLite", [[["Code", "Kodi", "Код"], repo("bulutli-texnologiyalar")]]],
  ["Tez Yordam", 1, "Flutter, React, FastAPI, PostgreSQL", [[["Code", "Kodi", "Код"], repo("tez-yordam-platformasi")]]],
  ["SkillTrace AI", 0, "Java, Spring Boot, JUnit", [[["Code", "Kodi", "Код"], repo("SkillTracerApp")]]],
  ["Talim", 1, "Kotlin, Room, FastAPI", [[["Code", "Kodi", "Код"], repo("talim")]]],
  [["SOC notes", "SOC konspektlari", "Конспекты по SOC"], 1, ["Linux, log analysis, Cyber Kill Chain", "Linux, loglar tahlili, Cyber Kill Chain", "Linux, анализ логов, Cyber Kill Chain"], [[["Notes", "O‘qish", "Читать"], repo("soc-portfolio")]]],
];
const STACK = [
  [["Web and 3D", "Veb va 3D", "Веб и 3D"], "React, TypeScript, Next.js, Three.js, Tailwind"], [["Mobile", "Mobil", "Мобильные"], "Kotlin, Jetpack Compose, Room, Flutter"], ["Telegram", "Bot API, Mini Apps, aiogram"], [["Games", "O‘yinlar", "Игры"], "Godot 4, GDScript"], ["Backend", "Python, FastAPI, SQLAlchemy, Java, Spring Boot, Node.js"],
  [["Data", "Ma’lumotlar", "Данные"], "PostgreSQL, Redis, SQLite, Supabase"], [["Tests and delivery", "Test va ishga tushirish", "Тесты и запуск"], "pytest, Playwright, JUnit, Vitest, Docker, GitHub Actions"], [["Security", "Xavfsizlik", "Безопасность"], "Windows Event Log, MITRE ATT&CK, Linux, Nmap, TryHackMe"],
];

const go = (u) => (typeof u === "function" ? u() : u), raw = (name) => `https://raw.githubusercontent.com/${ME}/${ME}/main/assets/${FOLDERS[speech.now]}/${name}.svg`;
/** a wide picture with its tall version for phones, or a small one */
const wide = (name, url, alt) => `<p align="center"><a href="${go(url)}"><picture><source media="(max-width: 640px)" srcset="${raw(name + "-phone")}"><img src="${raw(name)}" width="100%" align="top" alt="${say(alt)}"></picture></a></p>`, big = (id) => wide(id, ...CARDS[id]);
const small = (id) => `<a href="${go(CARDS[id][0])}"><img src="${raw(id)}" width="418" align="top" alt="${say(CARDS[id][1])}"></a>`, pair = (a, b) => `<p align="center">${small(a)}&nbsp; ${small(b)}</p>`;

function page() {
  const tongues = ["English", "O‘zbekcha", "Русский"].map((s, i) => (i === speech.now ? `**${s}**` : `[${s}](${REPO}${FILES[i]})`)).join(" &nbsp;·&nbsp; ");
  const links = [[["Portfolio", "Portfolio", "Портфолио"], site()], ["CV, PDF", SITE + "cv/Rahmatjon_Boboqulov_CV.pdf"], ["Telegram", "https://t.me/R_0126"], ["Email", "mailto:boboqulovrahmatjon6@gmail.com"], ["LinkedIn", "https://www.linkedin.com/in/rahmatjon-boboqulov-9972bb442"]].map(([s, u]) => `**[${say(s)}](${u})**`).join(" &nbsp;·&nbsp; ");
  return `${wide("hero", site(), ["Rahmatjon Boboqulov. A wish is typed and hundreds of cursors fly together into the project that answers it.", "Boboqulov Rahmatjon. Istak yoziladi va yuzlab sichqoncha belgilari uchib kelib, shu ishni qiladigan loyihaga aylanadi.", "Rahmatjon Boboqulov. Кто-то пишет желание, и сотни курсоров слетаются в проект, который его исполняет."])}

${tongues}

${say(INTRO)}

${say(WORK)}

${links}

## ${say(["Projects at work", "Loyihalar ish ustida", "Проекты за работой"])}

${say(["Every picture shows the project doing its job. Click one to open it.", "Har bir rasmda loyiha o‘z ishini qilib turibdi. Ochish uchun bosing.", "На каждой картинке проект занят своим делом. Нажмите, чтобы открыть."])}

${[big("archivision"), pair("last-signal", "kernella"), pair("sayroq", "nazoratchi"), pair("yotoqxona", "savdo"), big("soc"), pair("qalqon", "pulim-ketdi")].join("\n\n")}

<details>
<summary><b>${say(["The same as a list: technologies, status and links", "Ro‘yxat ko‘rinishida: texnologiyalar, holati va havolalar", "То же списком: технологии, состояние и ссылки"])}</b></summary>

| ${say(["Project", "Loyiha", "Проект"])} | ${say(["Built with", "Nimada qilingan", "На чём сделан"])} | ${say(["Open", "Ochish", "Открыть"])} |
|---|---|---|
${LIST.map(([name, doing, tools, urls]) => `| **${say(name)}**${doing ? ", " + say(DOING) : ""} | ${say(tools)} | ${urls.map((u) => (u.length === 2 ? `[${say(u[0])}](${go(u[1])})` : say(u))).join(", ")} |`).join("\n")}

${say(["The live demos run on free hosting, so the first load can take about a minute.", "Demolar bepul serverda turadi, birinchi ochilish bir daqiqagacha cho‘zilishi mumkin.", "Демо работают на бесплатном хостинге, первая загрузка может занять около минуты."])}

</details>

## ${say(["How I check the work", "Ishni qanday tekshiraman", "Как я проверяю работу"])}

${wide("tests", () => site("how"), ["1,853 automated tests in eight projects, drawn like the GitHub calendar: one square is five tests.", "Sakkizta loyihada 1 853 ta avtomatik test, GitHub kalendari kabi chizilgan: bitta katak beshta test.", "1 853 автотеста в восьми проектах в виде календаря GitHub: одна клетка означает пять тестов."])}

${say(["Counted in December 2026 in each project’s own test suite.", "2026-yil dekabrda har loyihaning o‘z testlari bo‘yicha sanalgan.", "Подсчитано в декабре 2026 года по собственным тестам каждого проекта."])}

## ${say(["Stack", "Texnologiyalar", "Технологии"])}

| ${say(["Area", "Soha", "Область"])} | ${say(["What I use", "Nimalar bilan ishlayman", "С чем работаю"])} |
|---|---|
${STACK.map(([area, tools]) => `| **${say(area)}** | ${tools} |`).join("\n")}

${say(["I am a final-year Information Systems and Technologies student at Karshi State Technical University.", "Qarshi davlat texnika universitetida Axborot tizimlari va texnologiyalari yo‘nalishining bitiruvchi kurs talabasiman.", "Учусь на последнем курсе Каршинского государственного технического университета, направление «Информационные системы и технологии»."])}

${wide("farewell", "https://t.me/R_0126", ["Hundreds of cursors spell RAHMAT, thank you in Uzbek, then RAHMATJON, and fly away as a paper plane. Telegram: @R_0126", "Yuzlab sichqoncha belgilari RAHMAT, keyin RAHMATJON deb yozadi va qog‘oz samolyot bo‘lib uchib ketadi. Telegram: @R_0126", "Сотни курсоров пишут RAHMAT, то есть спасибо, затем RAHMATJON и улетают бумажным самолётиком. Telegram: @R_0126"])}

<p align="center"><sub>${say(["Every picture here is an SVG drawn by", "Bu sahifadagi har bir rasm SVG bo‘lib, uni", "Каждая картинка здесь это SVG, который рисует"])} <a href="${REPO}build.mjs">${say(["a script in this repository", "shu repozitoriydagi skript", "скрипт из этого репозитория"])}</a>${say([". No widgets, no trackers.", " chizadi. Vidjetlar va kuzatuvchilar yo‘q.", ". Никаких виджетов и трекеров."])}</sub></p>
`;
}
/** [file, text] of the page in the language that is set now */
export const readme = () => [FILES[speech.now], page()];
