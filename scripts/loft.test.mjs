import assert from "node:assert/strict";
import test from "node:test";
import * as k from "../kit/iso-kit.mjs";
import * as G from "../kit/lathe.mjs";
import { limbRings, leafRings, curveThrough } from "../kit/organic.mjs";

const P = k.fitProjection([[-40, -40, 0], [40, 40, 0], [0, 0, 60]], 400, 300, { pad: 20 });

const ringAt = (centre, u, v, rx, ry, count, phase = 0) =>
  Array.from({ length: count }, (_, index) => {
    const angle = phase + (index / count) * Math.PI * 2;
    return G.add3(centre, G.add3(G.mul3(u, rx * Math.cos(angle)), G.mul3(v, ry * Math.sin(angle))));
  });

test("a straight loft of one span draws the same faces as the prism", () => {
  const F = G.frameAlong([0, 0, 0], [0, 0, 1]);
  const square = [[-4, -3], [4, -3], [4, 3], [-4, 3]];
  const prism = G.prismOf(F, square, 0, 12, P);
  const rings = [0, 12].map((s) => square.map(([x, y]) => G.add3([0, 0, s], G.add3(G.mul3(F.u, x), G.mul3(F.v, y)))));
  const loft = G.loft(rings, P, { caps: "ends" });
  const faces = (paths) => paths.shades.flatMap((d) => (d ? d.split("M").filter(Boolean).map((part) => `M${part}`) : [])).sort();
  assert.deepEqual(faces(loft), faces(prism));
  assert.ok(loft.fill.length > 0);
});

test("loftPieces returns one band per span, sorted far to near", () => {
  const rings = [
    ringAt([0, 0, 0], [1, 0, 0], [0, 1, 0], 3, 3, 12),
    ringAt([0, 0, 10], [1, 0, 0], [0, 1, 0], 4, 4, 12),
    ringAt([2, 0, 20], [1, 0, 0], [0, 1, 0], 2, 2, 12),
  ];
  const pieces = G.loftPieces(rings, P);
  assert.equal(pieces.length, 2);
  assert.ok(pieces[0].depth <= pieces[1].depth);
  for (const piece of pieces) assert.match(piece.paths.fill, /^M/);
});

test("the fill of a round loft covers every projected ring point", () => {
  const rings = [0, 8, 16].map((s) => ringAt([0, 0, s], [1, 0, 0], [0, 1, 0], 5, 5, 16));
  const polygons = G.loftPieces(rings, P).map((piece) => {
    const numbers = piece.paths.fill.match(/-?[\d.]+/g).map(Number);
    const polygon = [];
    for (let index = 0; index < numbers.length; index += 2) polygon.push([numbers[index], numbers[index + 1]]);
    return polygon;
  });
  const inside = ([x, y], polygon) => {
    let hit = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
      const [xi, yi] = polygon[i];
      const [xj, yj] = polygon[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  };
  const onEdge = ([x, y], polygon) =>
    polygon.some(([ax, ay], index) => {
      const [bx, by] = polygon[(index + 1) % polygon.length];
      const dx = bx - ax;
      const dy = by - ay;
      const length = Math.hypot(dx, dy) || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (length * length)));
      return Math.hypot(x - (ax + dx * t), y - (ay + dy * t)) < 0.6;
    });
  for (const ring of rings) {
    for (const point of ring) {
      const [x, y] = k.iso(point, P);
      assert.ok(polygons.some((polygon) => inside([x, y], polygon) || onEdge([x, y], polygon)), `point ${x.toFixed(1)},${y.toFixed(1)} outside every band fill`);
    }
  }
});

test("a loft refuses rings of different lengths and single rings", () => {
  assert.throws(() => G.loftPieces([ringAt([0, 0, 0], [1, 0, 0], [0, 1, 0], 2, 2, 8)], P), /at least two rings/);
  assert.throws(() => G.loftPieces([ringAt([0, 0, 0], [1, 0, 0], [0, 1, 0], 2, 2, 8), ringAt([0, 0, 1], [1, 0, 0], [0, 1, 0], 2, 2, 6)], P), /same number of points/);
});

test("a rib row follows a radius that changes along the part", () => {
  const F = G.frameAlong([0, 0, 0], [0, 0, 1]);
  const straight = G.ribsOf(F, 0, 20, 4, 8, P, { fade: [0.5, 1] });
  const curved = G.ribsOf(F, 0, 20, (s) => 4 + 2 * Math.sin(s / 20), 8, P, { fade: [0.5, 1] });
  assert.equal(straight.length, curved.length);
  assert.notEqual(straight[0].d, curved[0].d);
});

test("limbRings keeps the count, follows the radius and settles its frames", () => {
  const rings = limbRings([[0, 0, 0], [0, 0, 10], [0, 0, 20]], [4, 3, 2], { count: 12 });
  assert.equal(rings.length, 3);
  for (const ring of rings) assert.equal(ring.length, 12);
  const radii = rings.map((ring) => ring.reduce((sum, point) => sum + Math.hypot(point[0], point[1]), 0) / ring.length);
  assert.ok(radii[0] > radii[2]);
  const direction = G.sub3(rings[1][0], rings[0][0]);
  assert.ok(G.len3(direction) > 0);
});

test("a leaf tapers to nothing at both ends and widens in the middle", () => {
  const rings = leafRings({ at: [0, 0, 40], along: [1, 0, 0], length: 30, width: 7, thickness: 1 });
  const width = (ring) => {
    const centre = G.mul3(ring.reduce((sum, point) => G.add3(sum, point), [0, 0, 0]), 1 / ring.length);
    return ring.reduce((sum, point) => sum + G.len3(G.sub3(point, centre)), 0) / ring.length;
  };
  assert.ok(width(rings[0]) < width(rings[Math.floor(rings.length / 2)]) / 2);
  assert.ok(width(rings[rings.length - 1]) < width(rings[Math.floor(rings.length / 2)]) / 2);
});

test("curveThrough keeps the first and last control points", () => {
  const points = [[0, 0, 0], [10, 0, 5], [20, 0, 0]];
  const curve = curveThrough(points, 6);
  assert.deepEqual(curve[0], points[0]);
  assert.deepEqual(curve[curve.length - 1], points[2]);
  assert.ok(curve.length > points.length);
});
