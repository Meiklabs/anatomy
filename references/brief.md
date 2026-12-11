# The brief

Anatomy decides most things itself: the object, the parts, the camera, the motion, the colours. A handful of choices genuinely change what gets built, and only the user can make them. Ask them once, before any geometry, in one round.

## Ask only what is missing

| Choice | Ask when | Options, recommended first | If you cannot ask |
|---|---|---|---|
| **Delivery** | The request does not say where the figure lives | standalone HTML · lone `.svg` file · React/Next.js component · PNG preview only | standalone HTML |
| **Theme** | The request does not name one | dark · light · both | dark |
| **Extras** | The request asks for no extra; multi-select | none · printable A4 sheet · OVA (SCORM 1.2) | none |
| **Size** | The request could plausibly be two tiers | the tier you would pick, with its part count and time in the description | Figure |
| **Numbers** | The figure must show real numbers and the request gives none | not a choice: one line naming what you need ("pool size, TTL, refill rate") | illustrative, said in one line |

Never ask what the object should be, which camera, how many parts, the language of the card (use the user's language), or whether it needs WebGL or 3D: those follow from the subject, and inventing the object is the job.

An Epic is still not started on the strength of an answer: give the estimate, propose the Hero version and let the user choose (workflow step 1).

Size and numbers rarely both need asking. If they do, ask the numbers as the fourth question and name the tier yourself in the brief line, since the tier follows from the answer.

## How to ask

In Claude Code, one `AskUserQuestion` call. One to four questions, two to four options each with a one-line description, the recommendation first, `multiSelect` for extras, and the automatic `Other` row left as the "you decide" escape. Do not run a second round.

```json
{ "questions": [
  { "header": "Delivery", "question": "Where will this figure live?", "multiSelect": false,
    "options": [ { "label": "Standalone HTML (Recommended)", "description": "One page you can open, kit and motion inlined." },
                 { "label": "Lone SVG", "description": "A single .svg with the styles embedded." },
                 { "label": "React / Next.js", "description": "Geometry modules plus server and client components." } ] },
  { "header": "Theme", "question": "Dark or light?", "multiSelect": false,
    "options": [ { "label": "Dark (Recommended)", "description": "The kit's default plate." },
                 { "label": "Light", "description": "Paper, for docs and print." },
                 { "label": "Both", "description": "One build each; the light one is verified as strictly." } ] }
] }
```

Anywhere else — claude.ai without the tool, Codex, OpenCode, Antigravity, MiniMax Code — ask the same questions as one short numbered list in the user's language, same order, same recommended defaults, and say "reply with the numbers, or `you decide`" so a single answer covers the rest.

## When to skip the brief

Build with the defaults above, and name them in one line, when:

- the run cannot ask: a headless or `-p` run, CI, an eval, or a harness with no question tool and no reply;
- the user asked for something quick, or asked to start without more questions.

A question whose answer is already in the request is dropped, not the whole round.

## After the answers

Say the brief in one line — delivery, theme, extras, size — and go straight to the work; do not restate it as a document.

```text
Brief: standalone HTML, dark, printable A4 → Hero, about 2–4 hours.
```

Then write it as the first comment of the build script, so later turns and other agents inherit it instead of asking again:

```js
// Brief: standalone HTML, dark, printable A4; token bucket 20 tokens, refill 5/s; Hero
```

For a React figure, which has no build script, put the same line at the top of the geometry module (`geometry.ts`, or `figure.tsx` when there is only one file).
