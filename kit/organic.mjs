import { add3, cross3, dot3, len3, mul3, sub3, unit3 } from "./lathe.mjs";

const TAU = Math.PI * 2;

export function ringAt(centre, u, v, rx, ry, count = 16, phase = 0) {
  return Array.from({ length: count }, (_, index) => {
    const angle = phase + (index / count) * TAU;
    return add3(centre, add3(mul3(u, rx * Math.cos(angle)), mul3(v, ry * Math.sin(angle))));
  });
}

// Catmull-Rom through the control points, so a limb bends smoothly instead of at the joints.
export function curveThrough(points, steps = 8) {
  if (points.length < 3) return points.map((point) => [...point]);
  const out = [];
  for (let index = 0; index < points.length - 1; index += 1) {
    const p0 = points[Math.max(0, index - 1)];
    const p1 = points[index];
    const p2 = points[index + 1];
    const p3 = points[Math.min(points.length - 1, index + 2)];
    for (let step = 0; step < steps; step += 1) {
      const t = step / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push(
        [0, 1, 2].map((axis) =>
          0.5 *
          (2 * p1[axis] +
            (-p0[axis] + p2[axis]) * t +
            (2 * p0[axis] - 5 * p1[axis] + 4 * p2[axis] - p3[axis]) * t2 +
            (-p0[axis] + 3 * p1[axis] - 3 * p2[axis] + p3[axis]) * t3),
        ),
      );
    }
  }
  out.push([...points[points.length - 1]]);
  return out;
}

// Frames along a polyline that keep a steady "up" (parallel transport), so rings never twist.
export function sweepFrames(points) {
  const frames = [];
  let u = null;
  for (let index = 0; index < points.length; index += 1) {
    const before = points[Math.max(0, index - 1)];
    const after = points[Math.min(points.length - 1, index + 1)];
    const a = unit3(sub3(after, before));
    if (u) {
      const projected = sub3(u, mul3(a, dot3(u, a)));
      u = len3(projected) < 1e-6 ? unit3(cross3(Math.abs(a[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1], a)) : unit3(projected);
    } else {
      u = unit3(cross3(Math.abs(a[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1], a));
    }
    frames.push({ o: points[index], a, u, v: unit3(cross3(a, u)) });
  }
  return frames;
}

const radiiAlong = (radii, t) => {
  if (!Array.isArray(radii)) return radii;
  const at = t * (radii.length - 1);
  const index = Math.min(radii.length - 2, Math.floor(at));
  return radii[index] + (radii[index + 1] - radii[index]) * (at - index);
};

export function limbRings(points, radii, { count = 16, shape = 1, smooth = 0 } = {}) {
  const centres = smooth > 0 ? curveThrough(points, smooth) : points.map((point) => [...point]);
  const frames = sweepFrames(centres);
  return frames.map((frame, index) => {
    const radius = radiiAlong(radii, index / (frames.length - 1));
    return ringAt(frame.o, frame.u, frame.v, radius, radius * shape, count);
  });
}

// A leaf or a petal: a lens cross-section swept along a curve, tapering to nothing at both ends.
export function leafRings({
  at,
  along,
  up = [0, 0, 1],
  across: acrossGiven = null,
  length = 30,
  width = 6,
  thickness = 1.1,
  bend = 0,
  curl = 0,
  count = 14,
  ring = 14,
  shape = 1,
} = {}) {
  const forward = unit3(along);
  const lift = unit3(sub3(up, mul3(forward, dot3(up, forward))) || [0, 0, 1]);
  const from = 0.02;
  const to = 0.98;
  return Array.from({ length: count }, (_, index) => {
    const t = from + ((to - from) * index) / (count - 1);
    const centre = add3(add3(at, mul3(forward, length * t)), mul3(lift, bend * t * t));
    const tangent = unit3(add3(mul3(forward, length), mul3(lift, 2 * bend * t)));
    let across;
    if (acrossGiven) {
      const flat = sub3(acrossGiven, mul3(tangent, dot3(acrossGiven, tangent)));
      across = len3(flat) < 1e-6 ? unit3(cross3([0, 0, 1], tangent)) : unit3(flat);
    } else {
      across = unit3(cross3([0, 0, 1], tangent));
      if (len3(across) < 1e-6) across = [1, 0, 0];
    }
    let normal = unit3(cross3(tangent, across));
    const roll = curl * t;
    if (roll) {
      const rolled = add3(mul3(across, Math.cos(roll)), mul3(normal, Math.sin(roll)));
      across = rolled;
      normal = sub3(mul3(normal, Math.cos(roll)), mul3(across, Math.sin(roll)));
    }
    const halfWidth = width * Math.sin(Math.PI * t) ** 0.7;
    const halfThick = thickness * Math.sin(Math.PI * t) ** 0.5;
    return ringAt(centre, across, normal, halfWidth, halfThick * shape, ring);
  });
}

// The centres of a leaf's rings, for a midrib that follows the leaf.
export const leafCentre = (ring) => mul3(ring.reduce((sum, point) => add3(sum, point), [0, 0, 0]), 1 / ring.length);
