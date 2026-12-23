import test from "node:test";
import assert from "node:assert/strict";
import { tracker, measure } from "./src/tracking.ts";
import { moves, lookup, suggestions } from "./src/moves.ts";
import { advance, initial } from "./src/session.ts";
test("search recognizes typos and existing names", () => {
  assert.equal(suggestions("sqaut")[0].name, "Squat");
  assert.equal(lookup("Pushups").name, "Push-up");
});
test("repeat, hold, partial range and tracking loss", () => {
  for (const move of moves) {
    const track = tracker(move);
    let t = 0;
    const scores = [];
    function pose(progress) {
      for (let i = 0; i < 3; i++) {
        const { grade } = track(
          move.start + progress * (move.end - move.start),
          (t += 80),
        );
        if (grade) scores.push(grade);
      }
    }
    [1, 0, 0.2, 0, 1, 1, 0, 0, 0.7, 0, 1].forEach(pose);
    t += 700;
    pose(0);
    assert.deepEqual(scores, [100, 70], move.name);
  }
});
test("reject missing landmarks and correct for video aspect", () => {
  assert.equal(measure(moves[0], [], 2), undefined);
  const points = [];
  [
    [0.2, 0.4],
    [0.3, 0.6],
    [0.4, 0.4],
  ].forEach(([x, y], i) => (points[23 + i * 2] = { x, y, visibility: 0.9 }));
  assert.ok(Math.abs(measure(moves[0], points, 2) - 90) < 0.01);
});
test("mixed rounds and paused rests", () => {
  const w = {
    circuits: 2,
    exercises: [{ reps: 2, duration: 1 }, { duration: 3 }],
  };
  let s = initial;
  const run = (type, delta) => (s = advance(w, s, { type, delta }));
  run("toggle");
  for (let i = 0; i < 2; i++) {
    run("tick", 4000);
    run("rep");
    run("rep");
    assert.equal(s.rest, 1000);
    run("toggle");
    run("tick", 2000);
    assert.equal(s.rest, 1000);
    run("toggle");
    run("tick", 1000);
    run("tick", 3000);
    if (!i) {
      assert.equal(s.rest, 15000);
      run("tick", 15000);
    }
  }
  assert.equal(s.running, false);
  assert.equal(s.elapsed, 14000);
  assert.equal(s.step, 4);
});

test("Next completes just one active rep set without adding scores", () => {
  const workout = { exercises: [{ reps: 8 }, { duration: 5 }, { reps: 12 }] };
  const next = (state) => advance(workout, state, { type: "next" });
  assert.equal(next(initial), initial);
  const rest = next({ ...initial, running: true, elapsed: 8000 });
  assert.equal(rest.step, 1);
  assert.equal(next(rest), rest);
  const timed = advance(workout, rest, { type: "tick", delta: 1000 });
  assert.equal(next(timed), timed);
  const last = advance(workout, timed, { type: "tick", delta: 5000 });
  const done = next(advance(workout, last, { type: "tick", delta: 1000 }));
  assert.equal(done.step, 3);
  assert.equal(done.running, false);
  assert.equal(done.elapsed, 13000);
  assert.deepEqual(done.grades, []);
});

import { instructions, pose } from "./src/motion.ts";
test("every library exercise has three cues and a moving instructor inside the frame", () => {
  for (const { name } of moves) {
    assert.equal(instructions[name].length, 3, name);
    assert.notDeepEqual(pose(name, 0), pose(name, 1), name);
    for (let i = 0; i <= 20; i++) {
      const p = pose(name, i / 20);
      for (const [x, y] of [
        p.head,
        p.hip,
        ...p.arm,
        ...p.far,
        ...p.leg,
        ...p.rear,
      ]) {
        assert.ok(
          x >= 0 && x <= 360 && y >= 0 && y <= 220,
          name + " " + x + "," + y,
        );
      }
    }
  }
});
