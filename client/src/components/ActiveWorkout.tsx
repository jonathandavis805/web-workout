import { Lesson } from "./Tutorial";
import { Print } from "./Library";
import { useEffect, useReducer, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getWorkout, completeWorkout } from "../api";
import { lookup } from "../moves";
import { advance, initial, type Action } from "../session";
import type { Workout } from "../types";
import { Camera } from "./Camera";

export function ActiveWorkout() {
  const { id } = useParams();
  const [workout, load] = useState<Workout>();
  const [failed, error] = useState(false);
  const [run, restart] = useState(0);
  useEffect(() => {
    let cancelled = false;
    getWorkout(Number(id))
      .then((w) => {
        if (!cancelled) load(w);
      })
      .catch(() => {
        if (!cancelled) error(true);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);
  if (failed || (workout && !workout.exercises.length))
    return <Link to="/">Workout unavailable · Back home</Link>;
  if (!workout || workout.id !== Number(id)) return <p>Loading workout…</p>;
  return (
    <Session
      key={id + "-" + run}
      workout={workout}
      reset={() => restart(run + 1)}
    />
  );
}
function clock(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
function Session({ workout, reset }: { workout: Workout; reset: () => void }) {
  const [state, dispatch] = useReducer(
    (s: typeof initial, a: Action) => advance(workout, s, a),
    initial,
  );
  const { running, rest, step, ms, count, grades } = state;
  const [demo, showDemo] = useState(() => {
    try {
      return localStorage.getItem("gruuve.showDemo") !== "off";
    } catch {
      return true;
    }
  });
  function changeDemo(value: boolean) {
    showDemo(value);
    try {
      localStorage.setItem("gruuve.showDemo", value ? "on" : "off");
    } catch {
      /* Storage can be disabled. */
    }
  }
  const [camera, enable] = useState(false);
  const [saving, report] = useState("Saving…");
  const audio = useRef<AudioContext | null>(null);
  const saved = useRef(false);
  const rounds = workout.circuits || 1,
    length = workout.exercises.length,
    total = length * rounds;
  const exercise = workout.exercises[step % length];
  const next = workout.exercises[(step + 1) % length];
  const move = lookup(exercise.name);
  const coaching = camera && !!move;
  const finished = step >= total;
  const seconds = Math.round(state.elapsed / 1000);
  useEffect(() => {
    if (!running) return;
    let previous = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      dispatch({ type: "tick", delta: now - previous });
      previous = now;
    }, 100);
    let lock: WakeLockSentinel | undefined,
      disposed = false;
    async function wake() {
      if (document.hidden || !navigator.wakeLock) return;
      try {
        const acquired = await navigator.wakeLock.request("screen");
        if (disposed) await acquired.release();
        else lock = acquired;
      } catch {
        /* Device policy may prevent a screen lock. */
      }
    }
    wake();
    document.addEventListener("visibilitychange", wake);
    return () => {
      disposed = true;
      clearInterval(timer);
      lock?.release();
      document.removeEventListener("visibilitychange", wake);
    };
  }, [running]);
  useEffect(
    () => () => {
      audio.current?.close();
    },
    [],
  );
  useEffect(() => {
    if (!step || !audio.current) return;
    const ctx = audio.current;
    const tone = ctx.createOscillator(),
      volume = ctx.createGain();
    tone.frequency.value = finished ? 990 : 660;
    volume.gain.value = 0.12;
    volume.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    tone.connect(volume).connect(ctx.destination);
    tone.start();
    tone.stop(ctx.currentTime + 0.4);
  }, [step, finished]);
  useEffect(() => {
    if (finished && !saved.current) {
      saved.current = true;
      completeWorkout(workout.id!, seconds)
        .then(() => report("Saved to activity"))
        .catch(() => report("Could not save activity"));
    }
  }, [finished, seconds, workout.id]);
  function toggle() {
    try {
      audio.current ??= new AudioContext();
      audio.current.resume().catch(() => {});
    } catch {
      /* Sound is optional. */
    }
    dispatch({ type: "toggle" });
  }
  const progress = exercise.reps
    ? count / exercise.reps
    : ms / (exercise.duration * 1000);
  return (
    <main className="mx-auto max-w-3xl p-4 sm:p-8">
      <Link to="/" className="font-semibold">
        ← My workouts
      </Link>
      <div className="spine">
        <Print id={workout.id!} />
      </div>
      <section className="player text-center text-white rounded-3xl p-6 sm:p-10">
        <p className="uppercase tracking-widest text-xs font-bold text-teal-200">
          {workout.name}
        </p>
        {finished ? (
          <>
            <h1 className="text-4xl mt-6">Workout complete</h1>
            <p className="my-5">
              {rounds} {rounds === 1 ? "round" : "rounds"} · {clock(seconds)}{" "}
              active · {saving}
            </p>
          </>
        ) : (
          <>
            <p className="my-4">
              Round {Math.floor(step / length) + 1} / {rounds} · Move{" "}
              {(step % length) + 1} / {length}
            </p>
            <progress
              className="w-full accent-lime-300"
              max={total}
              value={step + progress}
            />
            <h1 className="text-4xl mt-5">
              {rest > 0 ? "Up next · " : ""}
              {exercise.name}
            </h1>
            <div className="readout font-bold tabular-nums tracking-tight my-6 text-lime-200">
              {rest
                ? Math.ceil(rest / 1000)
                : exercise.reps
                  ? coaching
                    ? count + " / " + exercise.reps
                    : exercise.reps
                  : clock(Math.ceil(exercise.duration - ms / 1000))}
            </div>
            <p>
              {rest
                ? "Rest · seconds"
                : exercise.reps
                  ? "Repetitions"
                  : "Time left"}
            </p>
            {move && (
              <div className="guide">
                <div className="guide-options">
                  <label>
                    <input
                      type="checkbox"
                      checked={demo}
                      onChange={(e) => changeDemo(e.target.checked)}
                    />{" "}
                    Show demo
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={camera}
                      onChange={(e) => enable(e.target.checked)}
                    />{" "}
                    Camera coach
                  </label>
                </div>
                {demo && (
                  <section
                    className="lesson inline-demo"
                    aria-label={move.name + " demonstration"}
                  >
                    <Lesson key={step} move={move} inline />
                  </section>
                )}
                <p>{move.example}</p>
                {camera && (
                  <>
                    <small>
                      {move.view} view · On device ·{" "}
                      {
                        (
                          {
                            13: "Elbow",
                            25: "Knee",
                            23: "Hip",
                            11: "Shoulder",
                          } as Record<number, string>
                        )[move.joint[1]]
                      }{" "}
                      range only · {move.start}° → {move.end}° → {move.start}°
                    </small>
                    {running && !rest && (
                      <Camera
                        key={step}
                        move={move}
                        rep={(grade) => dispatch({ type: "rep", grade })}
                      />
                    )}
                  </>
                )}
              </div>
            )}
            {!move && <p className="my-4">Custom move · Manual tracking</p>}
            <div className="flex flex-wrap gap-3 justify-center">
              <button className="primary" onClick={toggle}>
                {running ? "Pause" : state.elapsed ? "Resume" : "Start"}
              </button>
              {exercise.reps && (
                <button
                  className="primary"
                  disabled={!running || !!rest}
                  onClick={() => dispatch({ type: coaching ? "rep" : "next" })}
                >
                  {coaching ? "+1 rep" : step + 1 === total ? "Finish" : "Next"}
                </button>
              )}
            </div>
            {step + 1 < total && (
              <p className="mt-5">
                Next · {next.name} ·{" "}
                {next.reps ? next.reps + " reps" : next.duration + "s"}
              </p>
            )}
          </>
        )}
        {!!grades.length && (
          <p className="my-4">
            Last range score {grades.at(-1)}% · Average{" "}
            {Math.round(grades.reduce((a, b) => a + b) / grades.length)}% across{" "}
            {grades.length} tracked {grades.length === 1 ? "rep" : "reps"}
          </p>
        )}
        {finished && !!grades.length && (
          <details>
            <summary className="cursor-pointer">Rep scores</summary>
            <ol className="flex flex-wrap justify-center gap-2 mt-3">
              {grades.map((grade, i) => (
                <li className="rounded-lg bg-white/10 p-2" key={i}>
                  #{i + 1} · {grade}%
                </li>
              ))}
            </ol>
          </details>
        )}
        <button className="mt-5 underline underline-offset-4" onClick={reset}>
          Restart workout
        </button>
      </section>
    </main>
  );
}
