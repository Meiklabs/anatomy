# OVAs: a figure that teaches, in an LMS

An OVA (objeto virtual de aprendizaje) is a self-contained learning object: a page with objectives, content, an activity and a scored check, whose metadata lets an LMS catalogue and reuse it. This skill builds one on top of a finished figure, and packs it as a SCORM 1.2 package.

Build the figure first. The OVA is a shell around it, never a replacement: all the craft rules in `SKILL.md` still apply, because the figure is the content.

## The shell

`ovaPage()` in `scripts/ova.mjs` writes one HTML page with this order, and only the parts you pass:

| Part | Field | What it is |
|---|---|---|
| Introducción | `intro` | One or two sentences that state the problem, plus at most one `.ova-note` for an honesty note (a model, an approximation). |
| Objetivos | `objectives` | 2–4 goals a learner can do afterwards. Each one is testable: "explicar", "leer", "justificar", not "conocer". |
| Figura | `plate` + `script` | The figure card (`plateHtml` output) and its live script. |
| Contenido | `sections` | 2–4 sections, each a title and HTML. True numbers, the same model that moves the figure. |
| Actividad | `activity` | Something to do with the figure itself: move it, record three readings, explain a behaviour. Never a link away. |
| Autoevaluación | `quiz` | 3–5 questions with feedback per option and a mastery score. |

Rules:

- **Content and figure agree.** If the figure reads 20 px per turn, the text says 20 px per turn and the quiz asks about it. A learner who moves the figure has already seen every answer.
- **The activity uses the figure's own controls.** Name the pointer and the keys the figure really listens to; the dial indicator, for instance, takes the arrow keys, `Home` and `End`.
- **One idea per question**, and each question maps to one objective. Distractors are mistakes a learner would actually make, and every option carries feedback that says why it is right or wrong — the feedback is where the teaching happens.
- **Mastery 70 by default** (`meta.masteryScore`, the same value in the manifest). Use 80 only when the content is a safety or compliance check.
- **Language.** Write the OVA in the language of its audience; pass it as `meta.language` and the page's `<html lang>` follows. The repo's example, `examples/ova-dial-indicator/`, is in Spanish.

## Build

```js
import { ovaPage, writeOva } from "../../scripts/ova.mjs";
import { dialFigure } from "../dial-indicator/build.mjs";

const figure = dialFigure();
const meta = { title: "…", slug: "…", description: "…", author: "…", language: "es", version: "1.0", masteryScore: 70, typicalLearningTime: "00:30:00", subject: "Metrología dimensional", license: "CC BY 4.0" };
const html = ovaPage({ meta, plate: figure.body, script: figure.script, intro, objectives, sections, activity, quiz });
writeOva({ dir: join(HERE, "ova"), meta, files: [{ name: "index.html", content: html }] });
```

`writeOva` writes the folder (`index.html`, `imsmanifest.xml`) and a `<slug>-scorm12.zip` next to it. Add extra assets (a poster PNG, a PDF) to `files`; the manifest lists them automatically. A figure that ships as several files (React build, WebGL assets) works the same way: pass them all, keep the entry as `index.html`.

To pack a folder that already exists, without a build script, write a spec and run the CLI:

```json
{ "dir": "out", "meta": { "title": "…", "description": "…", "author": "…" } }
```

```sh
node scripts/ova.mjs ova.json
```

## What the package reports

The page carries its own SCORM 1.2 runtime: it finds `window.API` through the parent frames (and `window.opener`), calls `LMSInitialize`, and writes:

| Element | Value |
|---|---|
| `cmi.core.lesson_status` | `incomplete` on load, `passed` or `failed` after the check |
| `cmi.core.score` | `min 0`, `max 100`, `raw` = percent correct |
| `cmi.interactions.n.*` | `id`, `type choice`, `student_response`, `result` |
| `cmi.core.suspend_data` | the chosen answers, so the check survives a resume |
| `cmi.core.session_time`, `cmi.core.exit` | written on `pagehide` |

Opened without an LMS, the page still scores and shows feedback; nothing throws. Keep the runtime as it is: it is what makes the package a SCO rather than a web page in a zip.

## Metadata

`scormManifest()` refuses to build without `title`, `description` and `author`, because an OVA without them cannot be found in a repository. It emits ADL SCORM 1.2 with an IEEE LOM block: general (title, language, description, keywords), lifecycle (version, author), technical, educational (type, learner role, context, difficulty, typical learning time), rights from `license`, and a classification from `subject`.

Give real values. The duration should match what the content asks of a learner, not the build time.

## Verify

1. `node examples/<name>/build.mjs` and confirm the folder and the zip appear.
2. Unzip it somewhere else (`Expand-Archive` on Windows, `unzip -l` elsewhere) and check it holds `imsmanifest.xml` and the entry page, nothing else stray.
3. Open the entry page in a browser: read the header, the figure, and take the quiz on purpose with a wrong answer — the feedback must explain, and the result must say what score was needed.
4. Run the figure checks the figure itself needs (`capture.mjs`, `lines.mjs`, and `--audit` when it has pipes). The OVA adds a shell, not a new way to verify art.
5. Upload the zip to a Moodle or SCORM Cloud sandbox when the user has one; if not, say the package is verified structurally and with a stubbed LMS, not in a real platform.

The example `examples/ova-dial-indicator/` is the reference, and `scripts/ova.test.mjs` proves the manifest, the zip and the page's contract.

## Limits

- SCORM 1.2 only. Moodle, Canvas and most Latin American LMSs read it; SCORM 2004 and xAPI are out of scope.
- One SCO, one page. An OVA with several SCOs means several `ovaPage` builds and a second organization item, which this script does not do.
- No server, no tracking beyond what the LMS stores, no accounts: the page is offline-first by design.
- The quiz is multiple choice with one answer per question. Sequencing, branches and adaptive paths belong to the LMS, not to the shell.
