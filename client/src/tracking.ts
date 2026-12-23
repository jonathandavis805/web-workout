import type { moves } from "./moves";
export type Move = (typeof moves)[number];
type Point = { x: number; y: number; visibility: number };
export function measure(
  move: Move,
  points: Point[],
  aspect: number,
  offset?: number,
) {
  if (offset === undefined) offset = bestSide(move, points);
  const side = move.joint.map((i) => points[i + offset]);
  if (side.some((p) => !p || p.visibility < 0.65)) return;

  const [a, b, c] = side;
  const direction = (p: Point) => Math.atan2(p.y - b.y, (p.x - b.x) * aspect);
  if ([a, c].some((p) => Math.hypot(p.y - b.y, (p.x - b.x) * aspect) < 0.04))
    return;
  return (Math.acos(Math.cos(direction(a) - direction(c))) * 180) / Math.PI;
}

// Require a stable start, excursion and return. Never join two disconnected tracks.
export function tracker(move: Move) {
  let armed = false,
    peak = 0,
    home = 0,
    away = 0,
    last = -Infinity;
  return (angle: number | undefined, now: number) => {
    if (now - last > 500) {
      armed = false;
      peak = home = away = 0;
    }
    if (angle === undefined)
      return { cue: "Step into view · show the whole movement" };
    last = now;
    const progress = (angle - move.start) / (move.end - move.start);
    home = progress <= 0.15 ? home + 1 : 0;
    if (!armed) {
      if (home >= 2) armed = true;
      return { cue: armed ? "Ready" : "Return to the starting position" };
    }
    away = progress >= 0.55 ? away + 1 : 0;
    if (away >= 2) peak = Math.max(peak, progress);
    if (home >= 2 && peak) {
      const grade = Math.round(100 * Math.min(1, peak));
      peak = 0;
      return { grade, cue: grade >= 90 ? "Target reached" : "Partial range" };
    }
    return {
      cue:
        progress >= 0.9
          ? "Target reached · return"
          : peak
            ? "Return to start"
            : "Move toward the target",
    };
  };
}

// Lock onto one side for each set so the far leg cannot complete a near-leg rep.
export function bestSide(move: Move, points: Point[]) {
  const confidence = (side: number) =>
    Math.min(...move.joint.map((i) => points[i + side]?.visibility ?? 0));
  return confidence(1) > confidence(0) ? 1 : 0;
}
