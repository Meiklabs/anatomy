import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { ISO_CSS } from "../kit/iso-kit.mjs";

const escape = (value) => String(value ?? "").replace(/[&<>"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[character]);
const slugOf = (value) => String(value).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "ova";

const OVA_CSS = `
.ova{background:var(--anatomy-page);color:var(--anatomy-text);font:16px/1.65 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased;margin:0}
.ova-skip{position:absolute;left:-9999px}
.ova-skip:focus{left:16px;top:16px;z-index:9;padding:8px 12px;background:var(--anatomy-card);color:var(--anatomy-strong);border-radius:6px}
.ova-header,.ova-nav,.ova-main,.ova-footer{width:min(760px,100% - 32px);margin-inline:auto}
.ova-header{margin-top:56px}
.ova-eyebrow{margin:0 0 12px;font:600 11px/1 var(--anatomy-mono);letter-spacing:.14em;text-transform:uppercase;color:var(--anatomy-muted)}
.ova-header h1{margin:0 0 16px;font-size:clamp(28px,4vw,40px);line-height:1.15;letter-spacing:-.02em;color:var(--anatomy-strong)}
.ova-lead{margin:0 0 24px;font-size:18px;color:var(--anatomy-text)}
.ova-meta{display:flex;flex-wrap:wrap;gap:8px 28px;margin:0 0 40px;padding:16px 0;border-block:1px solid var(--anatomy-shade-0);font-size:13px}
.ova-meta div{display:flex;gap:8px}
.ova-meta dt{color:var(--anatomy-muted)}
.ova-meta dd{margin:0;color:var(--anatomy-strong)}
.ova-nav{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:6px;padding:10px 0;margin-bottom:32px;background:var(--anatomy-page);border-bottom:1px solid var(--anatomy-shade-0)}
.ova-nav a{padding:5px 10px;border-radius:999px;font-size:13px;text-decoration:none;color:var(--anatomy-text);background:var(--anatomy-shade-1)}
.ova-nav a:hover,.ova-nav a:focus-visible{color:var(--anatomy-strong);background:var(--anatomy-shade-3)}
.ova-main section{margin:0 0 56px}
.ova-main h2{margin:0 0 14px;font-size:22px;line-height:1.25;letter-spacing:-.01em;color:var(--anatomy-strong)}
.ova-main h3{margin:26px 0 8px;font-size:16px;color:var(--anatomy-strong)}
.ova-main p,.ova-main li{max-width:68ch}
.ova-objectives{padding:0;margin:0;list-style:none;display:grid;gap:10px}
.ova-objectives li{position:relative;padding-left:28px}
.ova-objectives li::before{content:"";position:absolute;left:0;top:.55em;width:14px;height:2px;background:var(--anatomy-strong)}
.ova-note{padding:14px 16px;border-left:2px solid var(--anatomy-strong);background:var(--anatomy-shade-1);color:var(--anatomy-text)}
.ova-figure-wrap{margin:0}
.ova-quiz{display:grid;gap:22px}
.ova-question{margin:0;padding:18px 20px;border:1px solid var(--anatomy-shade-0);border-radius:10px;background:var(--anatomy-card)}
.ova-question legend{padding:0 6px;font-weight:600;color:var(--anatomy-strong)}
.ova-question label{display:flex;gap:10px;padding:6px 0;cursor:pointer}
.ova-question input{margin-top:.35em;accent-color:var(--anatomy-strong)}
.ova-question[data-state="right"]{border-color:var(--anatomy-green)}
.ova-question[data-state="wrong"]{border-color:var(--anatomy-red)}
.ova-feedback{margin:8px 0 0;min-height:1.5em;font-size:14px;color:var(--anatomy-muted)}
.ova-question[data-state="right"] .ova-feedback{color:var(--anatomy-green)}
.ova-question[data-state="wrong"] .ova-feedback{color:var(--anatomy-red)}
.ova-check{justify-self:start;padding:11px 22px;border:0;border-radius:8px;font:inherit;font-weight:600;cursor:pointer;background:var(--anatomy-strong);color:var(--anatomy-page)}
.ova-check:hover{filter:brightness(.9)}
.ova-result{margin:0;font-weight:600;color:var(--anatomy-strong)}
.ova-footer{margin:0 auto 72px;padding-top:24px;border-top:1px solid var(--anatomy-shade-0);font-size:13px;color:var(--anatomy-muted)}
`;

function quizHtml(quiz) {
  if (!quiz || !quiz.questions?.length) return "";
  const questions = quiz.questions.map((question, index) => `<fieldset class="ova-question" data-question="${index}"><legend>${index + 1}. ${escape(question.prompt)}</legend>${question.options.map((option, optionIndex) => `<label><input type="radio" name="q${index}" value="${optionIndex}"> <span>${escape(option.text)}</span></label>`).join("")}<p class="ova-feedback" data-feedback aria-live="polite"></p></fieldset>`).join("");
  return `<form class="ova-quiz" novalidate>${questions}<button class="ova-check" type="submit">Comprobar respuestas</button><p class="ova-result" role="status" aria-live="polite"></p></form>`;
}

function quizRuntime(quiz, mastery) {
  const data = quiz.questions.map((question) => ({
    correct: question.options.findIndex((option) => option.correct),
    feedback: question.options.map((option) => option.feedback || ""),
  }));
  return `
const ovaQUESTIONS = ${JSON.stringify(data)};
const ovaMASTERY = ${Number(mastery)};
const ovaLETTER = "abcdefghij";
const ovaFindApi = (win) => {
  for (let depth = 0; win && depth < 10; depth += 1, win = win.parent === win ? null : win.parent) if (win.API) return win.API;
  return null;
};
const ovaApi = ovaFindApi(window) || (window.opener ? ovaFindApi(window.opener) : null);
const ovaSet = (key, value) => { try { if (ovaApi) ovaApi.LMSSetValue(key, String(value)); } catch (error) { /* the LMS refused: the page stays usable */ } };
const ovaCommit = () => { try { if (ovaApi) ovaApi.LMSCommit(""); } catch (error) { /* nothing left to save */ } };
let ovaActive = false;
const ovaStarted = Date.now();
const ovaClock = () => {
  const total = Math.round((Date.now() - ovaStarted) / 1000);
  const pad = (value) => String(value).padStart(2, "0");
  return pad(Math.floor(total / 3600)) + ":" + pad(Math.floor((total % 3600) / 60)) + ":" + pad(total % 60);
};
const ovaForm = document.querySelector(".ova-quiz");
const ovaGroups = ovaForm ? [...ovaForm.querySelectorAll(".ova-question")] : [];
const ovaChosen = (group) => { const input = group.querySelector("input:checked"); return input ? Number(input.value) : -1; };
let ovaSaved = {};
try {
  // SCORM answers "true" or "false" as strings, so a bare truth test would take a refusal for success.
  ovaActive = Boolean(ovaApi && ovaApi.LMSInitialize("") === "true");
} catch (error) { ovaActive = false; }
if (ovaActive) {
  const status = ovaApi.LMSGetValue("cmi.core.lesson_status");
  if (!status || status === "not attempted") ovaSet("cmi.core.lesson_status", "incomplete");
  ovaSet("cmi.core.lesson_location", "ova");
  try { ovaSaved = JSON.parse(ovaApi.LMSGetValue("cmi.core.suspend_data") || "{}"); } catch (error) { ovaSaved = {}; }
  if (Array.isArray(ovaSaved.answers)) ovaSaved.answers.forEach((value, index) => {
    const input = ovaGroups[index]?.querySelector("input[value='" + value + "']");
    if (input) input.checked = true;
  });
}
addEventListener("pagehide", () => {
  if (!ovaActive) return;
  ovaSet("cmi.core.session_time", ovaClock());
  ovaSet("cmi.core.suspend_data", JSON.stringify({ answers: ovaGroups.map(ovaChosen) }));
  ovaSet("cmi.core.exit", "suspend");
  ovaCommit();
  try { ovaApi.LMSFinish(""); } catch (error) { /* the LMS is gone with the page */ }
});
if (ovaForm) {
  const ovaResult = ovaForm.querySelector(".ova-result");
  ovaForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const answers = ovaGroups.map(ovaChosen);
    if (answers.some((value) => value < 0)) {
      ovaResult.textContent = "Responde todas las preguntas antes de comprobar.";
      ovaForm.querySelector(".ova-question input:not(:checked)")?.focus();
      return;
    }
    let right = 0;
    ovaGroups.forEach((group, index) => {
      const ok = answers[index] === ovaQUESTIONS[index].correct;
      if (ok) right += 1;
      group.dataset.state = ok ? "right" : "wrong";
      group.querySelector("[data-feedback]").textContent = ovaQUESTIONS[index].feedback[answers[index]] || (ok ? "Correcto." : "Revisa esta idea en el contenido.");
    });
    const percent = Math.round((100 * right) / ovaGroups.length);
    const passed = percent >= ovaMASTERY;
    ovaResult.textContent = "Acertaste " + right + " de " + ovaGroups.length + " (" + percent + " %). " + (passed ? "Objetivo alcanzado." : "Necesitas " + ovaMASTERY + " % para aprobar.");
    if (!ovaActive) return;
    ovaGroups.forEach((group, index) => {
      ovaSet("cmi.interactions." + index + ".id", "q" + (index + 1));
      ovaSet("cmi.interactions." + index + ".type", "choice");
      ovaSet("cmi.interactions." + index + ".student_response", ovaLETTER[answers[index]]);
      ovaSet("cmi.interactions." + index + ".result", answers[index] === ovaQUESTIONS[index].correct ? "correct" : "wrong");
    });
    ovaSet("cmi.core.score.min", 0);
    ovaSet("cmi.core.score.max", 100);
    ovaSet("cmi.core.score.raw", percent);
    ovaSet("cmi.core.lesson_status", passed ? "passed" : "failed");
    ovaSet("cmi.core.suspend_data", JSON.stringify({ answers }));
    ovaCommit();
  });
}
`;
}

export function ovaPage({ meta, plate = "", intro = "", objectives = [], sections = [], activity = "", quiz = null, script = "", theme = "light" }) {
  if (!meta?.title) throw new Error("ovaPage needs meta.title");
  const language = meta.language || "es";
  const mastery = meta.masteryScore ?? quiz?.pass ?? 70;
  const nav = [
    intro ? `<a href="#intro">Introducción</a>` : "",
    objectives.length ? `<a href="#objetivos">Objetivos</a>` : "",
    plate ? `<a href="#objeto">Figura</a>` : "",
    sections.map((section, index) => `<a href="#s${index + 1}">${escape(section.title)}</a>`).join(""),
    activity ? `<a href="#actividad">Actividad</a>` : "",
    quiz ? `<a href="#evaluacion">Autoevaluación</a>` : "",
  ].join("");
  const facts = [
    meta.author ? ["Autoría", meta.author] : null,
    meta.typicalLearningTime ? ["Duración", meta.typicalLearningTime] : null,
    meta.version ? ["Versión", meta.version] : null,
    meta.license ? ["Licencia", meta.license] : null,
  ].filter(Boolean).map(([term, value]) => `<div><dt>${escape(term)}</dt><dd>${escape(value)}</dd></div>`).join("");
  const body = [
    intro ? `<section id="intro">${intro}</section>` : "",
    objectives.length ? `<section id="objetivos"><h2>Objetivos de aprendizaje</h2><ul class="ova-objectives">${objectives.map((goal) => `<li>${escape(goal)}</li>`).join("")}</ul></section>` : "",
    plate ? `<section id="objeto">${plate}</section>` : "",
    sections.map((section, index) => `<section id="s${index + 1}"><h2>${escape(section.title)}</h2>${section.html}</section>`).join(""),
    activity ? `<section id="actividad"><h2>Actividad</h2>${activity}</section>` : "",
    quiz ? `<section id="evaluacion"><h2>Autoevaluación</h2><p>Una respuesta por pregunta. El resultado se envía a la plataforma y queda guardado.</p>${quizHtml(quiz)}</section>` : "",
  ].join("");
  return `<!doctype html><html lang="${escape(language)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(meta.title)}</title><meta name="description" content="${escape(meta.description || "")}">${meta.author ? `<meta name="author" content="${escape(meta.author)}">` : ""}<style>${ISO_CSS}${OVA_CSS}</style></head><body class="iso ova" data-theme="${theme}"><a class="ova-skip" href="#objetivos">Ir al contenido</a><header class="ova-header"><p class="ova-eyebrow">Objeto virtual de aprendizaje</p><h1>${escape(meta.title)}</h1>${meta.description ? `<p class="ova-lead">${escape(meta.description)}</p>` : ""}${facts ? `<dl class="ova-meta">${facts}</dl>` : ""}</header><nav class="ova-nav" aria-label="Contenido del objeto">${nav}</nav><main class="ova-main">${body}</main><footer class="ova-footer">${escape(meta.title)}${meta.author ? ` · ${escape(meta.author)}` : ""}${meta.license ? ` · ${escape(meta.license)}` : ""}</footer><script type="module">${(script + quizRuntime(quiz || { questions: [] }, mastery)).replace(/<\/(script)/gi, "<\\/$1")}</script></body></html>`;
}

const lomString = (language, value) => `<langstring xml:lang="${escape(language)}">${escape(value)}</langstring>`;

export function scormManifest(meta, files = ["index.html"], entry = "index.html") {
  for (const field of ["title", "description", "author"]) if (!meta?.[field]) throw new Error(`scormManifest needs meta.${field}`);
  const language = meta.language || "es";
  const identifier = `OVA-${slugOf(meta.slug || meta.title)}`;
  const keywords = (meta.keywords || []).map((keyword) => `<keyword>${lomString(language, keyword)}</keyword>`).join("");
  const rights = `<rights><cost><value>no</value></cost><copyrightandotherrestrictions><value>${meta.license ? "yes" : "no"}</value></copyrightandotherrestrictions>${meta.license ? `<description>${lomString(language, meta.license)}</description>` : ""}</rights>`;
  const classification = meta.subject ? `<classification><purpose><value>discipline</value></purpose><taxonpath><source>${lomString(language, "Área de conocimiento")}</source><taxon><entry>${lomString(language, meta.subject)}</entry></taxon></taxonpath></classification>` : "";
  return `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="${escape(identifier)}" version="1.0" xmlns="http://www.imsproject.org/xsd/imscp_rootv1p1p2" xmlns:adlcp="http://www.adlnet.org/xsd/adlcp_rootv1p2" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.imsproject.org/xsd/imscp_rootv1p1p2 imscp_rootv1p1p2.xsd http://www.imsglobal.org/xsd/imsmd_rootv1p2p1 imsmd_rootv1p2p1.xsd http://www.adlnet.org/xsd/adlcp_rootv1p2 adlcp_rootv1p2.xsd">
  <metadata>
    <schema>ADL SCORM</schema>
    <schemaversion>1.2</schemaversion>
    <lom xmlns="http://www.imsglobal.org/xsd/imsmd_rootv1p2p1">
      <general>
        <title>${lomString(language, meta.title)}</title>
        <language>${escape(language)}</language>
        <description>${lomString(language, meta.description)}</description>
        ${keywords}
      </general>
      <lifecycle>
        ${meta.version ? `<version>${lomString(language, meta.version)}</version>` : ""}
        <contribute><role><value>author</value></role><centity><vcard>FN:${escape(meta.author)}</vcard></centity></contribute>
      </lifecycle>
      <metametadata><metadatascheme>ADL SCORM 1.2</metadatascheme></metametadata>
      <technical>
        <format>text/html</format>
        <location>${escape(entry)}</location>
      </technical>
      <educational>
        <learningresourcetype><value>simulation</value></learningresourcetype>
        <intendedenduserrole><value>learner</value></intendedenduserrole>
        <context><value>higher education</value></context>
        <difficulty><value>${escape(meta.difficulty || "medium")}</value></difficulty>
        ${meta.typicalLearningTime ? `<typicallearningtime><datetime>${escape(meta.typicalLearningTime)}</datetime></typicallearningtime>` : ""}
        <description>${lomString(language, meta.description)}</description>
        <language>${escape(language)}</language>
      </educational>
      ${rights}
      ${classification}
    </lom>
  </metadata>
  <organizations default="ORG-1">
    <organization identifier="ORG-1">
      <title>${lomString(language, meta.title)}</title>
      <item identifier="ITEM-1" identifierref="RES-1">
        <title>${lomString(language, meta.title)}</title>
        <adlcp:masteryscore>${Number(meta.masteryScore ?? 70)}</adlcp:masteryscore>
      </item>
    </organization>
  </organizations>
  <resources>
    <resource identifier="RES-1" type="webcontent" adlcp:scormtype="sco" href="${escape(entry)}">
${files.map((file) => `      <file href="${escape(file)}"/>`).join("\n")}
    </resource>
  </resources>
</manifest>
`;
}

const CRC_TABLE = Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value >>> 0;
});

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) crc = (crc >>> 8) ^ CRC_TABLE[(crc ^ byte) & 0xff];
  return (crc ^ 0xffffffff) >>> 0;
}

// Deterministic: entries sorted by name, a fixed 1980-01-01 stamp and no compression, so a rebuild is
// byte-identical on any Node version (deflate output changes between zlib builds).
export function ovaZip(files) {
  const entries = [...files]
    .map(({ name, content }) => {
      const data = Buffer.from(content);
      return { name: Buffer.from(name, "utf8"), data, method: 0, crc: crc32(data), size: data.length };
    })
    .sort((a, b) => a.name.compare(b.name));
  const parts = [];
  const central = [];
  let offset = 0;
  for (const entry of entries) {
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(entry.method, 8);
    local.writeUInt16LE(0, 10);
    local.writeUInt16LE(0x21, 12);
    local.writeUInt32LE(entry.crc, 14);
    local.writeUInt32LE(entry.data.length, 18);
    local.writeUInt32LE(entry.size, 22);
    local.writeUInt16LE(entry.name.length, 26);
    local.writeUInt16LE(0, 28);
    parts.push(local, entry.name, entry.data);
    const header = Buffer.alloc(46);
    header.writeUInt32LE(0x02014b50, 0);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(20, 6);
    header.writeUInt16LE(0, 8);
    header.writeUInt16LE(entry.method, 10);
    header.writeUInt16LE(0, 12);
    header.writeUInt16LE(0x21, 14);
    header.writeUInt32LE(entry.crc, 16);
    header.writeUInt32LE(entry.data.length, 20);
    header.writeUInt32LE(entry.size, 24);
    header.writeUInt16LE(entry.name.length, 28);
    header.writeUInt32LE(offset, 42);
    central.push(header, entry.name);
    offset += local.length + entry.name.length + entry.data.length;
  }
  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, directory, end]);
}

const readTree = (root) => readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath ?? entry.path, entry.name))
  .map((path) => ({ name: relative(root, path).split("\\").join("/"), content: readFileSync(path) }));

export function writeOva({ dir, meta, files, entry = "index.html" }) {
  if (!dir) throw new Error("writeOva needs a dir");
  if (!files?.some((file) => file.name === entry)) throw new Error(`writeOva needs a ${entry} file`);
  const items = files.filter((file) => file.name !== "imsmanifest.xml");
  mkdirSync(dir, { recursive: true });
  for (const file of items) {
    const path = join(dir, file.name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, file.content);
  }
  const manifest = scormManifest(meta, items.map((file) => file.name), entry);
  writeFileSync(join(dir, "imsmanifest.xml"), manifest);
  const zip = join(dir, "..", `${slugOf(meta.slug || meta.title)}-scorm12.zip`);
  writeFileSync(zip, ovaZip([{ name: "imsmanifest.xml", content: manifest }, ...items]));
  return { dir, manifest: join(dir, "imsmanifest.xml"), zip, bytes: zip.length };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const spec = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const ovaResult = writeOva({ dir: spec.dir, meta: spec.meta, files: readTree(spec.dir), entry: spec.entry });
  console.log("wrote", ovaResult.zip);
}
