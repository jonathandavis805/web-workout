import type { Workout } from "./types";
export const initial = {
  step: 0,
  running: false,
  ms: 0,
  elapsed: 0,
  rest: 0,
  count: 0,
  grades: [] as number[],
};
export type Action =
  | { type: "toggle" }
  | { type: "next" }
  | { type: "tick"; delta: number }
  | { type: "rep"; grade?: number };
export function advance(
  workout: Workout,
  state: typeof initial,
  action: Action,
) {
  if (action.type === "toggle") return { ...state, running: !state.running };
  if (!state.running) return state;
  const length = workout.exercises.length;
  const exercise = workout.exercises[state.step % length];
  let next = state;
  if (action.type === "tick") {
    if (state.rest)
      return { ...state, rest: Math.max(0, state.rest - action.delta) };
    next = {
      ...state,
      ms: state.ms + action.delta,
      elapsed: state.elapsed + action.delta,
    };
  } else if (action.type === "next") {
    if (state.rest || !exercise.reps) return state;
    next = { ...state, count: exercise.reps };
  } else {
    if (state.rest) return state;
    next = {
      ...state,
      count: state.count + 1,
      grades: action.grade ? [...state.grades, action.grade] : state.grades,
    };
  }
  if (
    exercise.reps
      ? next.count < exercise.reps
      : next.ms < exercise.duration * 1000
  )
    return next;
  const step = next.step + 1;
  const running = step < length * (workout.circuits || 1);
  return {
    ...next,
    running,
    step,
    ms: 0,
    count: 0,
    rest: running ? (step % length ? 1000 : 15000) : 0,
  };
}
