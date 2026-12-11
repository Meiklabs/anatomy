import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { kitScript } from "../../scripts/inline-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));

const WIDTH = 620;
const HEIGHT = 430;

const BASE = { x: -92, y: -52, w: 184, d: 104, r: 7 };
const BASE_H = 10;
const FOOT_H = 4;

// Stem: a slightly wandering polyline; each span is one turned segment.
const STEM = [
  [0, 0, 11],
  [1.5, 0, 46],
  [-1.5, 1, 84],
  [0.5, -1, 118],
  [4, 0, 142],
];
const STEM_R = [3.6, 3.2, 2.9, 2.6, 2.4];

// Leaf frames: base point, along the leaf, and the face normal.
const LEAVES = [
  { at: [0.5, -1, 116], along: [-0.9, 0.36, 0.12], normal: [0.08, 0.5, 0.86], scale: 0.8 },
  { at: [-1.5, 1, 84], along: [0.34, 0.9, 0.1], normal: [0.3, -0.12, 0.95], scale: 0.66 },
];

const FLOWER_JOINT = [4, 0, 142];
const FLOWER_TOP = [24, -2, 134];
const FLOWER_END = [26, -2, 104];
const BELL = [[0, 2, 1], [4, 3.6, 1], [10, 6.4, 1], [17, 9.2, 1], [23, 11, 1], [27.5, 11.4, 1], [30, 11, 1]];
const RIM_AT = 29.4;
const RIM_R = 11.2;

const BUD_JOINT = [-1.5, 1, 96];
const BUD_TOP = [-18, 12, 88];
const BUD = [[0, 1.2, 1], [4, 2.7, 1], [8, 3.3, 1], [11, 2.1, 1]];

const LEAF = [[0, 0], [4, 3.4], [10, 5.6], [18, 6.2], [26, 3.6], [32, 0], [26, -3.6], [18, -6.2], [10, -5.6], [4, -3.4]];
const LEAF_H = 1.6;

const PERIOD_MS = 851; // an 18 cm pendulum: 2π√(L/g)

const P = k.fitProjection(
  [
    ...k.boxCorners(BASE, -BASE_H - FOOT_H, 0),
    [FLOWER_END[0] + RIM_R, FLOWER_END[1] - RIM_R, FLOWER_END[2]],
    [FLOWER_END[0] - RIM_R, FLOWER_END[1] + RIM_R, FLOWER_END[2] - 4],
    [BUD_TOP[0] - 4, BUD_TOP[1] + 3, BUD_TOP[2] - 11],
    ...LEAVES.map(({ at, along, scale }) => G.add3(at, G.mul3(G.unit3(along), 32 * scale))),
  ],
  WIDTH,
  HEIGHT,
  { pad: 30, azimuth: 38, elevation: 24 },
);

const at = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const depth = (point) => k.depthOf(point, P);

function base() {
  const out = [`<path class="iso-halo" d="${k.haloOf(BASE, -BASE_H - FOOT_H, BASE_H, P)}"/>`];
  for (const [x, y] of k.corners(BASE, 20)) {
    out.push(S(k.cylinder(x, y, 6, -BASE_H - FOOT_H, 1.4, P, 24), { tone: "lo", className: "wood" }));
    out.push(S(k.cylinder(x, y, 4.6, -BASE_H - FOOT_H + 1.4, FOOT_H - 1.4, P, 24), { tone: "mid", className: "wood" }));
  }
  out.push(S(k.slabOf(BASE, -BASE_H, BASE_H, P, 8, 1.4), { tone: "mid", className: "wood" }));
  out.push(L(k.planOutline(k.insetPlan(BASE, 4), 0, P), { tone: "lo" }));
  const plate = { x: -34, y: BASE.y + BASE.d - 20, w: 68, d: 12, r: 1.5 };
  out.push(S(k.slabOf(plate, 0, 1.2, P, 4, 0.3), { tone: "lo", crease: "none", className: "brass" }));
  out.push(k.faceTextSvg(k.topMatrix([plate.x + 5, plate.y + plate.d / 2 + 1.1], 1.2, P, "x"), "Lapageria rosea", { size: 3.2, tone: "hi" }));
  out.push(D([at([plate.x + 3, plate.y + 3, 1.2]), at([plate.x + plate.w - 3, plate.y + plate.d - 3, 1.2])], { size: 0.4 }));
  out.push(S(k.cylinder(0, 0, 8.4, 0, 9, P, 32), { tone: "mid", className: "brass" }));
  out.push(L(k.knurl(0, 0, 8.4, 0, 9, 40, P), { tone: "lo" }));
  out.push(S(k.cylinder(0, 0, 6.4, 9, 2.2, P, 32), { tone: "hi", className: "brass" }));
  return out.join("");
}

function limb(from, to, r0, r1, { className = "stem", tone = "mid", steps = 20 } = {}) {
  const span = G.sub3(to, from);
  const length = G.len3(span);
  const F = G.frameAlong(from, G.unit3(span));
  return {
    depth: depth(G.lerp3(from, to, 0.5)),
    html: S(G.lathe([[0, r0, 1], [length, r1, 1]], F, P, { steps, rims: "all" }), { tone, crease: "none", className }),
  };
}

const knuckle = (centre, radius, className, tone = "mid") => ({ depth: depth(centre), html: S(G.sphereOf(centre, radius, P, { steps: 22 }), { tone, className }) });

function stem() {
  const items = [];
  for (let index = 0; index < STEM.length - 1; index += 1) {
    items.push(limb(STEM[index], STEM[index + 1], STEM_R[index], STEM_R[index + 1]));
    if (index > 0) items.push(knuckle(STEM[index], STEM_R[index] * 1.06, "stem"));
  }
  items.push(knuckle(STEM[STEM.length - 1], 2.6, "stem"));
  return items;
}

const halfWidth = (s) => {
  for (let index = 0; index < 5; index += 1) {
    const [x0, w0] = LEAF[index];
    const [x1, w1] = LEAF[index + 1];
    if (s >= x0 && s <= x1) return w0 + ((w1 - w0) * (s - x0)) / (x1 - x0);
  }
  return 0;
};

// Radius of the bell at s, so the rib rows sit on the surface instead of a cone across it.
const bellR = (s, meridian = BELL) => {
  for (let index = 0; index < meridian.length - 1; index += 1) {
    const [s0, r0] = meridian[index];
    const [s1, r1] = meridian[index + 1];
    if (s >= s0 && s <= s1) return r0 + ((r1 - r0) * (s - s0)) / (s1 - s0);
  }
  return meridian[meridian.length - 1][1];
};

const ribRows = (F, meridian, spans, count) =>
  spans
    .map(([s0, s1, seams]) => k.fadedSvg(G.ribsOf(F, s0, s1, bellR(s0, meridian) - 0.16, count, P, { r1: bellR(s1, meridian) - 0.16, fade: [0.5, 1], seams })))
    .join("");

function leaf({ at: root, along, normal, scale }) {
  const u0 = G.unit3(along);
  const a = G.unit3(normal);
  const v = G.unit3(G.cross3(a, u0));
  const u = G.cross3(v, a);
  const F = G.frameOf(root, a, u, v);
  const face = (s, r) => G.add3(G.add3(root, G.add3(G.mul3(u, s), G.mul3(v, r))), G.mul3(a, LEAF_H + 0.08));
  const html = [S(G.prismOf(F, LEAF.map(([x, y]) => [x * scale, y * scale]), 0, LEAF_H, P), { tone: "mid", className: "leaf" })];
  html.push(`<g class="leaf-veins">${L(k.pathOf([1, 10, 20, 30.4].map((s) => at(face(s * scale, 0)))), { tone: "lo" })}`);
  for (const s of [6, 12, 18, 24]) {
    const half = halfWidth(s + 3) * scale * 0.94;
    html.push(L(k.pathOf([at(face(s * scale, 0)), at(face((s + 3) * scale, half))]), { tone: "lo" }));
    html.push(L(k.pathOf([at(face(s * scale, 0)), at(face((s + 3) * scale, -half))]), { tone: "lo" }));
  }
  html.push("</g>");
  return { depth: depth(G.add3(root, G.mul3(u, 14 * scale))), html: html.join("") };
}

function flower() {
  const F = G.frameAlong(FLOWER_TOP, G.unit3(G.sub3(FLOWER_END, FLOWER_TOP)));
  const body = S(G.lathe(BELL, F, P, { steps: 44, rims: "all" }), { tone: "mid", className: "petal" });
  const ribs = ribRows(F, BELL, [[3, 8, false], [8, 16, false], [16, RIM_AT, false]], 6);
  const tips = [];
  for (let index = 0; index < 6; index += 1) {
    const angle = (index * Math.PI) / 3;
    const spur = G.frameAlong(G.pointOf(F, RIM_AT, RIM_R, angle), G.radialOf(F, angle));
    tips.push(S(G.lathe([[0, 1, 1], [2.2, 0.4, 1]], spur, P, { steps: 14, rims: "none" }), { tone: "mid", className: "petal" }));
  }
  return { depth: depth(G.pointOf(F, 15, 6, 0)), html: `<g data-part="flower">${body}${ribs}${tips.join("")}</g>` };
}

function bud() {
  const a = G.unit3([0, 0, -1]);
  const F = G.frameAlong(BUD_TOP, a);
  const body = S(G.lathe(BUD, F, P, { steps: 32, rims: "all" }), { tone: "mid", className: "petal" });
  return { depth: depth(G.add3(BUD_TOP, G.mul3(a, 5))), html: body + ribRows(F, BUD, [[2, 5.5, false], [5.5, 9, true]], 6) };
}

const pedicel = (from, to, joint) => [
  limb(from, joint, 1.5, 1.35, { className: "stem", steps: 16 }),
  limb(joint, to, 1.35, 1.7, { className: "stem", steps: 16 }),
  knuckle(joint, 1.55, "stem"),
];

const plant = [
  ...stem(),
  ...LEAVES.map(leaf),
  ...pedicel(FLOWER_JOINT, FLOWER_TOP, [15, -1, 140]),
  ...pedicel(BUD_JOINT, BUD_TOP, [-10, 7, 94]),
  flower(),
  bud(),
].sort((left, right) => left.depth - right.depth);

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "Un copihue (Lapageria rosea) de modelo: un tallo que sube desde un porta-tallo de bronce sobre una base de madera, dos hojas con nervaduras y una flor en campana de seis tépalos que cuelga de su pedicelo. La flor se balancea como un péndulo de 18 cm cuando se la empuja.",
  body: [base(), ...plant.map((item) => item.html)].join(""),
});

// The kit shades every solid in one four-tone ramp. A plant needs its own materials, so each solid carries a class
// and the page overrides the four tones under it: rojo copihue, verde hoja, bronce y madera.
const MATERIALS = `<style>
.copihue .iso-solid.petal .iso-fill{fill:#5a1017}
.copihue .iso-solid.petal .iso-shade[data-shade="0"]{fill:#6d161f}
.copihue .iso-solid.petal .iso-shade[data-shade="1"]{fill:#83202a}
.copihue .iso-solid.petal .iso-shade[data-shade="2"]{fill:#9a2a35}
.copihue .iso-solid.petal .iso-shade[data-shade="3"]{fill:#b13641}
.copihue .iso-solid.petal .iso-top{fill:#c94a55}
.copihue .iso-solid.stem .iso-fill{fill:#22341c}
.copihue .iso-solid.stem .iso-shade[data-shade="0"]{fill:#2a3f22}
.copihue .iso-solid.stem .iso-shade[data-shade="1"]{fill:#36512a}
.copihue .iso-solid.stem .iso-shade[data-shade="2"]{fill:#436333}
.copihue .iso-solid.stem .iso-shade[data-shade="3"]{fill:#50753c}
.copihue .iso-solid.stem .iso-top{fill:#5e8747}
.copihue .iso-solid.leaf .iso-fill{fill:#162b1a}
.copihue .iso-solid.leaf .iso-shade[data-shade="0"]{fill:#1d3722}
.copihue .iso-solid.leaf .iso-shade[data-shade="1"]{fill:#27492d}
.copihue .iso-solid.leaf .iso-shade[data-shade="2"]{fill:#335c38}
.copihue .iso-solid.leaf .iso-shade[data-shade="3"]{fill:#3f6e44}
.copihue .iso-solid.leaf .iso-top{fill:#4d814f}
.copihue .iso-solid.brass .iso-fill{fill:#4a3a17}
.copihue .iso-solid.brass .iso-shade[data-shade="0"]{fill:#5d4a1d}
.copihue .iso-solid.brass .iso-shade[data-shade="1"]{fill:#7a6226}
.copihue .iso-solid.brass .iso-shade[data-shade="2"]{fill:#977a31}
.copihue .iso-solid.brass .iso-shade[data-shade="3"]{fill:#b49441}
.copihue .iso-solid.brass .iso-top{fill:#cfae55}
.copihue .iso-solid.wood .iso-fill{fill:#241b12}
.copihue .iso-solid.wood .iso-shade[data-shade="0"]{fill:#2f2419}
.copihue .iso-solid.wood .iso-shade[data-shade="1"]{fill:#3d2f21}
.copihue .iso-solid.wood .iso-shade[data-shade="2"]{fill:#4b3a29}
.copihue .iso-solid.wood .iso-shade[data-shade="3"]{fill:#5a4631}
.copihue .iso-solid.wood .iso-top{fill:#6b543b}
.copihue .iso-solid.petal .iso-crease,.copihue .iso-solid.petal .iso-bevel{stroke:#a8333f}
.copihue .iso-solid.leaf .iso-crease,.copihue .iso-solid.leaf .iso-bevel{stroke:#356b39}
.copihue .iso-solid.stem .iso-crease,.copihue .iso-solid.stem .iso-bevel{stroke:#41682f}
.copihue .leaf-veins .iso-line{stroke:#2d5531}
</style>`;

const body = k.plateHtml({
  fig: "Fig 1",
  title: "Copihue",
  hint: "Arrastra el puntero para mover la flor",
  readout: "balanceo +0,0° · periodo 851 ms",
  keys: [
    { mark: "red", label: "La flor: una campana de revolución con seis costillas y seis tépalos" },
    { mark: "green", label: "Hojas: dos prismas de un polígono convexo, con nervaduras" },
  ],
  caption:
    "Un copihue de modelo a escala sobre su porta-tallo. La flor cuelga del pedicelo y se mueve como un péndulo de 18 cm: su periodo, T = 2π√(L/g), es 0,85 s. Las hojas son prismas convexos; el tallo y el pedicelo son cuerpos de revolución encadenados.",
  body: `<div class="iso-stage copihue" tabindex="0" role="slider" aria-label="Copihue: las flechas empujan la flor colgante" aria-valuemin="-15" aria-valuemax="15" aria-valuenow="0">${MATERIALS}${svg}</div>`,
});

const live = `
const P = ${JSON.stringify(P)};
const PIVOT = ${JSON.stringify(at(FLOWER_TOP))};
const PERIOD = ${PERIOD_MS};
const OMEGA = (2 * Math.PI) / (PERIOD / 1000);
const stage = document.querySelector(".iso-stage");
const svg = stage.querySelector("svg");
const flower = svg.querySelector('[data-part="flower"]');
const readout = document.querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const REACH = 0.26;
let theta = 0, rate = 0, target = 0, frame = 0, last = 0, clock = 0, touring = true, visible = false, idle = 0;
function draw() {
  flower.setAttribute("transform", "rotate(" + ((theta * 180) / Math.PI).toFixed(2) + " " + PIVOT[0].toFixed(2) + " " + PIVOT[1].toFixed(2) + ")");
  const degrees = (theta * 180) / Math.PI;
  const text = "balanceo " + (degrees >= 0 ? "+" : "") + degrees.toFixed(1).replace(".", ",") + "° · periodo " + PERIOD + " ms";
  if (readout.textContent !== text) readout.textContent = text;
  stage.setAttribute("aria-valuenow", String(Math.round(degrees)));
  stage.setAttribute("aria-valuetext", text);
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  if (touring) { clock += dt; target = Math.sin((clock / 1.7) * Math.PI) * 0.18; }
  if (still.matches) target = 0;
  const stiff = OMEGA * OMEGA;
  const drag = 2 * 0.12 * OMEGA;
  for (let step = 0; step < 4; step += 1) {
    rate += (-(theta - target) * stiff - rate * drag) * (dt / 4);
    theta += rate * (dt / 4);
  }
  if (Math.abs(theta - target) < 0.0006 && Math.abs(rate) < 0.0006) { theta = target; rate = 0; }
  draw();
  const settled = !touring && theta === target && rate === 0;
  frame = visible && !settled ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
const steer = (next) => {
  touring = false;
  target = clamp(next, -REACH, REACH);
  clearTimeout(idle);
  idle = setTimeout(() => { target = 0; touring = !still.matches; clock = 0; run(); }, 3600);
  run();
};
new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "120px 0px" }).observe(stage);
stage.addEventListener("pointermove", (event) => {
  const box = svg.getBoundingClientRect();
  const share = clamp((event.clientX - box.left) / box.width, 0, 1);
  steer((share * 2 - 1) * REACH);
});
stage.addEventListener("pointerleave", () => steer(0));
stage.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") { event.preventDefault(); steer(target + 0.08); }
  if (event.key === "ArrowRight") { event.preventDefault(); steer(target - 0.08); }
  if (event.key === "Home" || event.key === "End") { event.preventDefault(); steer(0); }
});
draw();
`;

const theme = process.argv.includes("--light") ? "light" : "dark";
const name = theme === "light" ? "copihue-light.html" : "copihue.html";
writeFileSync(join(HERE, name), k.pageHtml({ title: "Copihue", theme, body, script: kitScript() + live }));
console.log("wrote", name);
