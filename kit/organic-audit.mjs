import { add3, len3, mul3, sub3 } from "./lathe.mjs";

// A declared organic contact: a petal that grows out of a receptacle, a leaf out of a stem. The machine audit
// forbids parts sunk into each other; an organic figure says where it is allowed, and this records it.
export function meld(host, child, meta = {}) {
  if (!host || !child) throw new Error("meld: needs a host and a child");
  if (host === child) throw new Error("meld: a part cannot meld with itself");
  return { kind: "meld", host, child, ...meta };
}

const centreOf = (ring) => mul3(ring.reduce((sum, point) => add3(sum, point), [0, 0, 0]), 1 / ring.length);
const meanRadius = (ring) => {
  const centre = centreOf(ring);
  return ring.reduce((sum, point) => sum + len3(sub3(point, centre)), 0) / ring.length;
};

// Checks for swept organic parts. These replace the machine audit for lofted bodies, which it cannot represent.
export function loftProblems(rings, { name = "loft", caps = "ends", monotone = null, closed = true, tolerance = 1e-6 } = {}) {
  const problems = [];
  if (!Array.isArray(rings) || rings.length < 2) return [`${name}: needs at least two rings`];
  const count = rings[0]?.length ?? 0;
  if (count < 3) problems.push(`${name}: a ring needs at least three points`);
  rings.forEach((ring, index) => {
    if (ring.length !== count) problems.push(`${name}: ring ${index} has ${ring.length} points, expected ${count}`);
  });
  const radii = rings.map(meanRadius);
  rings.forEach((ring, index) => {
    const interior = index > 0 && index < rings.length - 1;
    if (interior && radii[index] < tolerance) problems.push(`${name}: ring ${index} is pinched shut inside the part`);
  });
  for (let index = 0; index < rings.length - 1; index += 1) {
    const step = len3(sub3(centreOf(rings[index + 1]), centreOf(rings[index])));
    if (step < tolerance) problems.push(`${name}: rings ${index} and ${index + 1} sit on top of each other`);
  }
  if (closed) {
    const cappedStart = caps === "ends" || caps === "start";
    const cappedEnd = caps === "ends" || caps === "end";
    if (!cappedStart && radii[0] > tolerance * 10) problems.push(`${name}: the start ring is an opening (${radii[0].toFixed(2)}) with no cap`);
    if (!cappedEnd && radii[radii.length - 1] > tolerance * 10) problems.push(`${name}: the end ring is an opening (${radii[radii.length - 1].toFixed(2)}) with no cap`);
  }
  if (monotone === "up" || monotone === "down") {
    const sign = monotone === "up" ? 1 : -1;
    for (let index = 1; index < radii.length; index += 1) {
      if ((radii[index] - radii[index - 1]) * sign < -tolerance) {
        problems.push(`${name}: radius reverses at ring ${index} (${radii[index - 1].toFixed(2)} to ${radii[index].toFixed(2)})`);
        break;
      }
    }
  }
  return problems;
}

export function organicAudit(parts, { melds = [] } = {}) {
  const problems = [];
  const byName = new Map();
  for (const part of parts) {
    if (byName.has(part.name)) problems.push(`${part.name}: name used twice`);
    byName.set(part.name, part);
    problems.push(...loftProblems(part.rings, part));
  }
  const declared = new Set();
  for (const contact of melds) {
    if (!byName.has(contact.host)) problems.push(`meld: unknown host ${contact.host}`);
    if (!byName.has(contact.child)) problems.push(`meld: unknown child ${contact.child}`);
    if (declared.has(contact.child)) problems.push(`meld: ${contact.child} is declared twice`);
    declared.add(contact.child);
  }
  return { problems, melds, parts: parts.length };
}

export function organicAuditOrExit(parts, options = {}) {
  const report = organicAudit(parts, options);
  if (report.problems.length) {
    for (const problem of report.problems) console.error(`  ${problem}`);
    process.exit(1);
  }
  console.log(`organic audit passed: ${report.parts} parts, ${report.melds.length} melds`);
  return report;
}
