import assert from "node:assert/strict";
import test from "node:test";
import { meld, loftProblems, organicAudit } from "../kit/organic-audit.mjs";
import { limbRings } from "../kit/organic.mjs";

const rings = (count = 3, points = 12, radius = 3) => Array.from({ length: count }, (_, index) =>
  Array.from({ length: points }, (_, point) => {
    const angle = (point / points) * Math.PI * 2;
    return [radius * Math.cos(angle), radius * Math.sin(angle), index * 4];
  }));

test("a clean loft passes every check", () => {
  assert.deepEqual(loftProblems(rings()), []);
});

test("a loft catches mismatched rings, a pinched interior ring and stacked rings", () => {
  const broken = rings();
  broken[1] = broken[1].slice(0, 8);
  assert.match(loftProblems(broken).join("\n"), /ring 1 has 8 points/);

  const pinched = rings();
  pinched[1] = pinched[1].map(() => [0, 0, 4]);
  assert.match(loftProblems(pinched).join("\n"), /pinched shut/);

  const stacked = rings();
  stacked[1] = stacked[0].map(([x, y]) => [x, y, 0]);
  assert.match(loftProblems(stacked).join("\n"), /sit on top of each other/);
});

test("an open end is a problem unless it is declared", () => {
  const open = rings(4);
  assert.match(loftProblems(open, { caps: "none" }).join("\n"), /opening/);
  assert.deepEqual(loftProblems(open, { caps: "none", closed: false }), []);
});

test("monotone radii are checked only when asked", () => {
  const waisted = rings(4).map((ring, index) => ring.map(([x, y, z]) => [x * (index === 2 ? 0.4 : 1), y * (index === 2 ? 0.4 : 1), z]));
  assert.deepEqual(loftProblems(waisted), []);
  assert.match(loftProblems(waisted, { monotone: "up" }).join("\n"), /radius reverses/);
});

test("a meld records an organic contact and refuses itself", () => {
  assert.deepEqual(meld("receptacle", "petal", { note: "grows out" }), { kind: "meld", host: "receptacle", child: "petal", note: "grows out" });
  assert.throws(() => meld("stem", "stem"), /cannot meld with itself/);
  assert.throws(() => meld("stem"), /needs a host and a child/);
});

test("the organic audit rejects an unknown or repeated child", () => {
  const parts = [
    { name: "stem", rings: limbRings([[0, 0, 0], [0, 0, 20]], [3, 2], { count: 12 }) },
    { name: "leaf", rings: rings() },
  ];
  const good = organicAudit(parts, { melds: [meld("stem", "leaf")] });
  assert.deepEqual(good.problems, []);
  assert.equal(good.parts, 2);

  const unknown = organicAudit(parts, { melds: [meld("stem", "petal")] });
  assert.match(unknown.problems.join("\n"), /unknown child petal/);

  const twice = organicAudit(parts, { melds: [meld("stem", "leaf"), meld("stem", "leaf")] });
  assert.match(twice.problems.join("\n"), /declared twice/);
});
