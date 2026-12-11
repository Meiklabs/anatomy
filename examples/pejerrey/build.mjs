import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { leafRings, limbRings, ringAt } from "../../kit/organic.mjs";
import { meld, organicAuditOrExit } from "../../kit/organic-audit.mjs";
import { kitScript } from "../../scripts/inline-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));

const WIDTH = 620;
const HEIGHT = 420;

const BASE = { x: -42, y: -24, w: 84, d: 48, r: 6 };
const BASE_H = 9;
const FOOT_H = 3.5;

// A pejerrey is 24 cm: the model is 26 units long, so one unit is about 9 mm.
const TAIL_X = -17;
const NOSE_X = 17;
const BODY_Z = 13;
const CUT = 14; // ring index where the front of the body hands over to the tail group
const BEAT_HZ = 1.8;

const P = k.fitProjection(
  [
    ...k.boxCorners(BASE, -BASE_H - FOOT_H, 0),
    [NOSE_X + 1, 0, BODY_Z + 6],
    [TAIL_X - 6, 0, BODY_Z + 3],
  ],
  WIDTH,
  HEIGHT,
  { pad: 28, azimuth: 62, elevation: 18 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const depth = (point) => k.depthOf(point, P);

const profile = (t) => ({
  x: TAIL_X + (NOSE_X - TAIL_X) * t,
  z: BODY_Z + 0.5 * Math.sin(Math.PI * t),
  w: 4.4 * Math.sin(Math.PI * t) ** 0.85,
  h: 6.5 * Math.sin(Math.PI * t) ** 0.7,
});

const COUNT = 40;
const rings = Array.from({ length: COUNT + 1 }, (_, index) => {
  const { x, z, w, h } = profile(index / COUNT);
  return ringAt([x, 0, z], [0, 1, 0], [0, 0, 1], Math.max(w, 0.05), Math.max(h, 0.05), 16);
});

function base() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BASE, -BASE_H - FOOT_H, BASE_H, P)}"/>`];
  for (const [x, y] of k.corners(BASE, 16)) {
    out.push(S(k.cylinder(x, y, 5, -BASE_H - FOOT_H, 1.2, P, 22), { tone: "lo", material: "wood" }));
    out.push(S(k.cylinder(x, y, 3.8, -BASE_H - FOOT_H + 1.2, FOOT_H - 1.2, P, 22), { tone: "mid", material: "wood" }));
  }
  out.push(S(k.slabOf(BASE, -BASE_H, BASE_H, P, 8, 1.2), { tone: "mid", material: "wood" }));
  out.push(L(k.planOutline(k.insetPlan(BASE, 3.5), 0, P), { tone: "lo" }));
  const plate = { x: -22, y: BASE.y + BASE.d - 15, w: 44, d: 9, r: 1.2 };
  out.push(S(k.slabOf(plate, 0, 1.1, P, 4, 0.25), { tone: "lo", crease: "none", material: "brass" }));
  out.push(k.faceTextSvg(k.topMatrix([plate.x + 4, plate.y + plate.d / 2 + 0.9], 1.1, P, "x"), "Odontesthes sp.", { size: 2.6, tone: "hi" }));
  out.push(S(k.cylinder(0, 0, 4.2, 0, 3.2, P, 26), { tone: "mid", material: "brass" }));
  out.push(L(k.knurl(0, 0, 4.2, 0, 3.2, 28, P, 0), { tone: "lo" }));
  return out.join("");
}

const swept = (pieces, style) => pieces.map((piece) => ({ depth: piece.depth, html: S(piece.paths, style) }));

function fin({ at: root, along, across, length, width, thickness = 0.4, bend = 0 }) {
  const rings = leafRings({ at: root, along, across, length, width, thickness, bend, count: 9, ring: 12 });
  return { rings, items: swept(G.loftPieces(rings, P), { tone: "mid", material: "scale" }) };
}

const caudal = fin({ at: [TAIL_X + 0.2, 0, BODY_Z], along: [-1, 0, 0], across: [0, 0, 1], length: 9, width: 9.2, bend: 0 });
const dorsal = fin({ at: [-1.5, 0, BODY_Z + 5.7], along: [0.94, 0, 0.18], across: [0, 0, 1], length: 8.5, width: 3.4 });
const anal = fin({ at: [-4.5, 0, BODY_Z - 5.2], along: [0.8, 0, -0.28], across: [0, 0, 1], length: 5.5, width: 3.2 });
const pectoral = fin({ at: [9, 3.4, BODY_Z - 2], along: [0.35, 0.9, -0.2], across: [0, 0, 1], length: 4, width: 2.4, bend: 0.3 });

const rodRings = limbRings([[1, 0, 1], [2.4, 0, 5], [3, 0, BODY_Z - 5.4]], [0.75, 0.7, 0.65], { count: 8 });

const frontBands = G.loftPieces(rings.slice(CUT), P);
const tailBands = G.loftPieces(rings.slice(0, CUT + 1), P);
const bodyItems = swept(frontBands, { tone: "mid", material: "scale" });

const tailHtml = [
  ...tailBands.map((piece) => S(piece.paths, { tone: "mid", material: "scale" })),
  ...caudal.items.map((item) => item.html),
].join("");
const tailDepth = Math.min(...tailBands.map((piece) => piece.depth), ...caudal.items.map((item) => item.depth));

const eyeAt = [13.6, 3.7, BODY_Z + 2];
const eye = { depth: depth(eyeAt), html: S(G.sphereOf(eyeAt, 0.95, P, { steps: 24 }), { tone: "hi", material: "wood" }) };

const gillX = 9;
const gill = [];
for (let index = 0; index <= 14; index += 1) {
  const angle = -1.15 + (2.3 * index) / 14;
  const t = (gillX - TAIL_X) / (NOSE_X - TAIL_X);
  const { z, w, h } = profile(t);
  gill.push(at([gillX, w * 0.99 * Math.cos(angle), z + h * 1.01 * Math.sin(angle)]));
}

const lateral = [];
for (let index = 0; index <= 12; index += 1) {
  const t = 0.12 + (0.78 * index) / 12;
  const { x, z, w } = profile(t);
  lateral.push(at([x, w * 1.02, z + 0.7]));
}

const items = [
  ...bodyItems,
  { depth: tailDepth, html: `<g data-part="tail">${tailHtml}</g>` },
  ...dorsal.items,
  ...anal.items,
  ...pectoral.items,
  eye,
  { depth: depth([gillX, 3, BODY_Z]), html: `<g class="gill">${L(k.pathOf(gill), { tone: "hi" })}</g>` },
  { depth: depth([0, 3.4, BODY_Z]), html: D(lateral, { size: 0.34, tone: "hi" }) },
  ...swept(G.loftPieces(rodRings, P), { tone: "mid", material: "brass" }),
].sort((left, right) => left.depth - right.depth);

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "Un pejerrey (Odontesthes) de modelo, montado sobre una base de madera por una varilla de bronce: cuerpo barrido con aletas dorsales, anal, pectorales y caudal, un ojo esférico y la línea lateral punteada. La cola bate en el plano horizontal.",
  body: [base(), ...items.map((item) => item.html)].join(""),
});

const body = k.plateHtml({
  fig: "Fig 1",
  title: "Pejerrey",
  hint: "Mueve el puntero para batir la cola",
  readout: "aleteo 6,9° · 1,8 Hz · 24 cm",
  keys: [
    { mark: "raised", label: "Cuerpo: 40 anillos barridos, más alto que ancho" },
    { mark: "lit", label: "Cola: el tercio trasero y la aleta caudal baten como un grupo" },
  ],
  caption:
    "Un pejerrey de modelo a escala sobre su montaje. El cuerpo es una superficie barrida de 40 anillos elípticos más altos que anchos; las aletas son hojas barridas. La cola bate a 1,8 Hz, el ritmo de crucero de un pejerrey de 24 cm, y la amplitud se controla con el puntero o las flechas.",
  body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Pejerrey: las flechas cambian la amplitud del batido de la cola" aria-valuemin="0" aria-valuemax="12" aria-valuenow="7">${svg}</div>`,
});

const live = `
const PIVOT = ${JSON.stringify(at(G.mul3(rings[CUT].reduce((sum, point) => G.add3(sum, point), [0, 0, 0]), 1 / rings[CUT].length)))};
const HZ = ${BEAT_HZ};
const stage = document.querySelector(".iso-stage");
const svg = stage.querySelector("svg");
const tail = svg.querySelector('[data-part="tail"]');
const readout = document.querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const MAX = 0.21;
let amplitude = 0.12, target = 0.12, phase = 0, frame = 0, last = 0, visible = false, idle = 0;
function draw() {
  const angle = still.matches ? 0 : Math.sin(phase) * amplitude;
  tail.setAttribute("transform", "rotate(" + ((angle * 180) / Math.PI).toFixed(2) + " " + PIVOT[0].toFixed(2) + " " + PIVOT[1].toFixed(2) + ")");
  const degrees = (amplitude * 180) / Math.PI;
  const text = "aleteo " + degrees.toFixed(1).replace(".", ",") + "° · " + HZ.toFixed(1).replace(".", ",") + " Hz · 24 cm";
  if (readout.textContent !== text) readout.textContent = text;
  stage.setAttribute("aria-valuenow", String(Math.round(degrees)));
  stage.setAttribute("aria-valuetext", text);
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  amplitude += (target - amplitude) * (1 - Math.exp(-dt / 0.25));
  phase += dt * HZ * 2 * Math.PI;
  draw();
  frame = visible ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
const steer = (next) => {
  target = clamp(next, 0, MAX);
  clearTimeout(idle);
  idle = setTimeout(() => { target = still.matches ? 0 : 0.12; run(); }, 3600);
  run();
};
new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "120px 0px" }).observe(stage);
stage.addEventListener("pointermove", (event) => {
  const box = svg.getBoundingClientRect();
  const share = clamp((event.clientX - box.left) / box.width, 0, 1);
  steer(0.02 + share * (MAX - 0.02));
});
stage.addEventListener("pointerleave", () => steer(0.12));
stage.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" || event.key === "ArrowDown") { event.preventDefault(); steer(target - 0.03); }
  if (event.key === "ArrowRight" || event.key === "ArrowUp") { event.preventDefault(); steer(target + 0.03); }
  if (event.key === "Home") { event.preventDefault(); steer(0); }
  if (event.key === "End") { event.preventDefault(); steer(MAX); }
});
draw();
`;

if (process.argv.includes("--organic")) {
  organicAuditOrExit(
    [
      { name: "body", rings },
      { name: "caudal", rings: caudal.rings },
      { name: "dorsal", rings: dorsal.rings },
      { name: "anal", rings: anal.rings },
      { name: "pectoral", rings: pectoral.rings },
    ],
    { melds: [meld("body", "caudal"), meld("body", "dorsal"), meld("body", "anal"), meld("body", "pectoral")] },
  );
}

const theme = process.argv.includes("--light") ? "light" : "dark";
const name = theme === "light" ? "pejerrey-light.html" : "pejerrey.html";
writeFileSync(join(HERE, name), k.pageHtml({ title: "Pejerrey", theme, body, script: kitScript() + live }));
console.log("wrote", name);
