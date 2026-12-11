import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../kit/iso-kit.mjs";
import * as G from "../../kit/lathe.mjs";
import { leafCentre, leafRings, limbRings } from "../../kit/organic.mjs";
import { meld, organicAuditOrExit } from "../../kit/organic-audit.mjs";
import { kitScript } from "../../scripts/inline-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));

const WIDTH = 620;
const HEIGHT = 430;

const BASE = { x: -92, y: -52, w: 184, d: 104, r: 7 };
const BASE_H = 10;
const FOOT_H = 4;

const STEM = [
  [0, 0, 11],
  [1.5, 0, 46],
  [-1.5, 1, 84],
  [0.5, -1, 118],
  [4, 0, 142],
];
const STEM_R = [3.6, 3.2, 2.9, 2.6, 2.4];

const LEAVES = [
  { at: [0.5, -1, 116], along: [-0.9, 0.36, 0.12], up: [0.08, 0.5, 0.86], length: 26, width: 6.4 },
  { at: [-1.5, 1, 84], along: [0.34, 0.9, 0.1], up: [0.3, -0.12, 0.95], length: 21, width: 5.2 },
];

const FLOWER_JOINT = [4, 0, 142];
const FLOWER_TOP = [24, -2, 134];
const FLOWER_END = [26, -2, 104];
const RIM_R = 11.2;

const BUD_JOINT = [-1.5, 1, 96];
const BUD_TOP = [-18, 12, 88];
const BUD = [[0, 1.2, 1], [4, 2.7, 1], [8, 3.3, 1], [11, 2.1, 1]];

const PERIOD_MS = 851; // an 18 cm pendulum: 2π√(L/g)

const P = k.fitProjection(
  [
    ...k.boxCorners(BASE, -BASE_H - FOOT_H, 0),
    [FLOWER_END[0] + RIM_R, FLOWER_END[1] - RIM_R, FLOWER_END[2]],
    [FLOWER_END[0] - RIM_R, FLOWER_END[1] + RIM_R, FLOWER_END[2] - 4],
    [BUD_TOP[0] - 4, BUD_TOP[1] + 3, BUD_TOP[2] - 11],
    ...LEAVES.map(({ at, along, length }) => G.add3(at, G.mul3(G.unit3(along), length))),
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
    out.push(S(k.cylinder(x, y, 6, -BASE_H - FOOT_H, 1.4, P, 24), { tone: "lo", material: "wood" }));
    out.push(S(k.cylinder(x, y, 4.6, -BASE_H - FOOT_H + 1.4, FOOT_H - 1.4, P, 24), { tone: "mid", material: "wood" }));
  }
  out.push(S(k.slabOf(BASE, -BASE_H, BASE_H, P, 8, 1.4), { tone: "mid", material: "wood" }));
  out.push(L(k.planOutline(k.insetPlan(BASE, 4), 0, P), { tone: "lo" }));
  const plate = { x: -34, y: BASE.y + BASE.d - 20, w: 68, d: 12, r: 1.5 };
  out.push(S(k.slabOf(plate, 0, 1.2, P, 4, 0.3), { tone: "lo", crease: "none", material: "brass" }));
  out.push(k.faceTextSvg(k.topMatrix([plate.x + 5, plate.y + plate.d / 2 + 1.1], 1.2, P, "x"), "Lapageria rosea", { size: 3.2, tone: "hi" }));
  out.push(D([at([plate.x + 3, plate.y + 3, 1.2]), at([plate.x + plate.w - 3, plate.y + plate.d - 3, 1.2])], { size: 0.4 }));
  out.push(S(k.cylinder(0, 0, 8.4, 0, 9, P, 32), { tone: "mid", material: "brass" }));
  out.push(L(k.knurl(0, 0, 8.4, 0, 9, 40, P, 0), { tone: "lo" }));
  out.push(S(k.cylinder(0, 0, 6.4, 9, 2.2, P, 32), { tone: "hi", material: "brass" }));
  return out.join("");
}

// Every sweep is drawn band by band, in the order loftPieces hands them over.
const swept = (rings, style) => G.loftPieces(rings, P).map((piece) => ({ depth: piece.depth, html: S(piece.paths, style) }));

const stemRings = limbRings(STEM, STEM_R, { count: 14, smooth: 6 });

function pedicel(from, joint, to) {
  const rings = limbRings([from, joint, to], [1.5, 1.35, 1.75], { count: 10, smooth: 5 });
  return { rings, items: swept(rings, { tone: "mid", material: "stem" }) };
}

function leaf({ at: root, along, up, length, width }) {
  const rings = leafRings({ at: root, along, up, length, width, thickness: 0.9, bend: 1.6, count: 14, ring: 14 });
  const items = swept(rings, { tone: "mid", material: "leaf" });
  const lift = G.unit3(up);
  const spine = rings.map((ring) => at(G.add3(leafCentre(ring), G.mul3(lift, 0.35))));
  const veins = [];
  for (const index of [3, 5, 7, 9]) {
    const centre = G.add3(leafCentre(rings[index]), G.mul3(lift, 0.35));
    const next = rings[Math.min(rings.length - 1, index + 2)];
    for (const side of [1, -1]) {
      const margin = next[side > 0 ? Math.floor(next.length / 4) : Math.ceil((next.length * 3) / 4)];
      veins.push(L(k.pathOf([at(centre), at(margin)]), { tone: "lo" }));
    }
  }
  items.push({ depth: depth(leafCentre(rings[Math.floor(rings.length / 2)])), html: `<g class="leaf-veins">${L(k.pathOf(spine), { tone: "lo" })}${veins.join("")}</g>${D([spine[0], spine[spine.length - 1]], { size: 0.5, tone: "lo" })}` });
  return { rings, items };
}

function flower() {
  const F = G.frameAlong(FLOWER_TOP, G.unit3(G.sub3(FLOWER_END, FLOWER_TOP)));
  const parts = [...swept(limbRings([FLOWER_TOP, G.pointOf(F, 3, 0, 0)], [1.9, 2.4], { count: 12 }), { tone: "hi", material: "petal" })];
  const petals = [];
  for (let index = 0; index < 6; index += 1) {
    const angle = (index / 6) * Math.PI * 2 + Math.PI / 6;
    const radial = [Math.cos(angle), Math.sin(angle), 0];
    const outer = index % 2 === 0;
    const start = G.pointOf(F, 1.6, outer ? 2.4 : 2, angle);
    const along = G.unit3(G.add3(G.mul3(radial, 0.72), [0, 0, -0.69]));
    const rings = leafRings({
      at: start,
      along,
      up: G.mul3(radial, -1),
      length: outer ? 28 : 24.5,
      width: outer ? 7.4 : 6.8,
      thickness: 0.8,
      bend: 5.2,
      curl: 0.14,
      count: 12,
      ring: 12,
    });
    petals.push(rings);
    parts.push(...swept(rings, { tone: "mid", material: "petal" }));
  }
  const centre = G.pointOf(F, 14, 4, 0);
  return { petals, depth: depth(centre), html: `<g data-part="flower">${parts.map((part) => part.html).join("")}</g>` };
}

function bud() {
  const F = G.frameAlong(BUD_TOP, G.unit3([0, 0, -1]));
  const body = S(G.lathe(BUD, F, P, { steps: 32, rims: "all" }), { tone: "mid", material: "petal" });
  const budR = (s) => {
    for (let index = 0; index < BUD.length - 1; index += 1) {
      const [s0, r0] = BUD[index];
      const [s1, r1] = BUD[index + 1];
      if (s >= s0 && s <= s1) return r0 + ((r1 - r0) * (s - s0)) / (s1 - s0);
    }
    return BUD[BUD.length - 1][1];
  };
  const ribs = k.fadedSvg(G.ribsOf(F, 0.05, 10.95, budR, 6, P, { fade: [0.5, 1] }));
  return { depth: depth(G.add3(BUD_TOP, [0, 0, -5])), html: body + ribs };
}

const flowerHead = flower();
const budHead = bud();
const pedicelFlower = pedicel(FLOWER_JOINT, [15, -1, 140], FLOWER_TOP);
const pedicelBud = pedicel(BUD_JOINT, [-10, 7, 94], BUD_TOP);
const leaves = LEAVES.map(leaf);

const plant = [
  ...swept(stemRings, { tone: "mid", material: "stem" }),
  ...leaves.flatMap((item) => item.items),
  ...pedicelFlower.items,
  ...pedicelBud.items,
  flowerHead,
  budHead,
].sort((left, right) => left.depth - right.depth);

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "Un copihue (Lapageria rosea) de modelo: un tallo que sube desde un porta-tallo de bronce sobre una base de madera, dos hojas con nervaduras y una flor de seis tépalos que cuelga de su pedicelo. La flor se balancea como un péndulo de 18 cm cuando se la empuja.",
  body: [base(), ...plant.map((item) => item.html)].join(""),
});

const body = k.plateHtml({
  fig: "Fig 1",
  title: "Copihue",
  hint: "Arrastra el puntero para mover la flor",
  readout: "balanceo +0,0° · periodo 851 ms",
  keys: [
    { mark: "red", label: "La flor: seis tépalos barridos con loft, de 27 y 23,5 unidades" },
    { mark: "green", label: "Hojas: dos hojas barridas con vena central y ocho nervaduras" },
  ],
  caption:
    "Un copihue de modelo a escala sobre su porta-tallo. La flor cuelga del pedicelo y se mueve como un péndulo de 18 cm: su periodo, T = 2π√(L/g), es 0,85 s. Tallo, pedicelos, hojas y tépalos son superficies barridas (loft) con un material propio; el botón es un cuerpo de revolución.",
  body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Copihue: las flechas empujan la flor colgante" aria-valuemin="-15" aria-valuemax="15" aria-valuenow="0"><style>.iso-stage .leaf-veins .iso-line{stroke:#2d5531}</style>${svg}</div>`,
});

const live = `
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

const organic = process.argv.includes("--organic");
if (organic) {
  const parts = [
    { name: "stem", rings: stemRings },
    { name: "pedicel-flower", rings: pedicelFlower.rings },
    { name: "pedicel-bud", rings: pedicelBud.rings },
    ...leaves.map((item, index) => ({ name: `leaf-${index + 1}`, rings: item.rings })),
    ...flowerHead.petals.map((rings, index) => ({ name: `petal-${index + 1}`, rings })),
  ];
  organicAuditOrExit(parts, {
    melds: [
      meld("stem", "pedicel-flower"),
      meld("stem", "pedicel-bud"),
      meld("stem", "leaf-1"),
      meld("stem", "leaf-2"),
      ...flowerHead.petals.map((_, index) => meld("pedicel-flower", `petal-${index + 1}`)),
    ],
  });
}

const theme = process.argv.includes("--light") ? "light" : "dark";
const name = theme === "light" ? "copihue-light.html" : "copihue.html";
writeFileSync(join(HERE, name), k.pageHtml({ title: "Copihue", theme, body, script: kitScript() + live }));
console.log("wrote", name);
