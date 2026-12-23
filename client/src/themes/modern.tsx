import { Link } from "react-router-dom";
import { Timer, Repeat2, Play, Pencil, Trash2 } from "lucide-react";
import type { Workout } from "../types";

export default function ModernWorkout({
  workout,
  index,
  remove,
}: {
  workout: Workout;
  index: number;
  remove?: (id: number) => void;
}) {
  const { id, name, exercises } = workout;
  const rounds = workout.circuits || 1;
  const seconds =
    exercises.reduce((s, e) => s + (e.reps ? 0 : e.duration), 0) * rounds;
  const reps = exercises.reduce((s, e) => s + (e.reps || 0), 0) * rounds;
  const count = exercises.length;
  const segments = Math.min(24, Math.max(1, count));
  return (
    <article className="session-card" data-tone={index % 3}>
      <div className="session-top">
        <div className="round-dial">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle
              cx="50"
              cy="50"
              r="45"
              pathLength="100"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              transform="rotate(-89 50 50)"
              strokeDasharray={
                segments === 1 ? "none" : 100 / segments - 1.6 + " 1.6"
              }
            />
          </svg>
          <strong>{rounds}</strong>
          {rounds === 1 ? "Round" : "Rounds"}
        </div>
        <div>
          <h2>{name}</h2>
          <div className="session-stats">
            <span>
              {count} {count === 1 ? "move" : "moves"}
            </span>
            {!!reps && (
              <span>
                <Repeat2 size={15} />
                {reps} reps
              </span>
            )}
            {!!seconds && (
              <span>
                <Timer size={15} />
                {Math.floor(seconds / 60)}:
                {String(seconds % 60).padStart(2, "0")}
              </span>
            )}
          </div>
        </div>
      </div>
      <ol>
        {exercises.map((e, i) => (
          <li key={e.id ?? i}>
            <span>{e.name}</span>
            <b>{e.reps ? e.reps + " reps" : e.duration + " s"}</b>
          </li>
        ))}
      </ol>
      <footer>
        <Link className="launch" to={"/workout/" + id}>
          <Play size={15} fill="currentColor" />
          Start workout
        </Link>
        {remove && (
          <>
            <Link to={"/edit/" + id} title="Edit" aria-label={"Edit " + name}>
              <Pencil size={17} />
            </Link>
            <button
              title="Delete"
              aria-label={"Delete " + name}
              onClick={() => id && remove(id)}
            >
              <Trash2 size={17} />
            </button>
          </>
        )}
      </footer>
    </article>
  );
}
