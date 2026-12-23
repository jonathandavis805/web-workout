import { Link } from "react-router-dom";
import { Pencil, Play, Trash2 } from "lucide-react";
import type { Workout } from "../types";

export default function WebWorkout({
  workout,
  index,
  remove,
}: {
  workout: Workout;
  index: number;
  remove?: (id: number) => void;
}) {
  const rounds = workout.circuits || 1;
  const count = workout.exercises.length;
  const url = "/workout/" + workout.id;
  const tracks = workout.exercises.map((ex, i) => (
    <li key={i}>
      <span>{String(i + 1).padStart(2, "0")}</span>
      <span>{ex.name}</span>
      <b>{ex.reps ? ex.reps + " reps" : ex.duration + " sec"}</b>
    </li>
  ));
  return (
    <article className="web-album">
      <header>
        <span className="web-led" aria-hidden="true" />
        <h2>
          <Link to={url}>{workout.name}</Link>
        </h2>
        <small>
          {rounds} {rounds === 1 ? "round" : "rounds"} · {count}{" "}
          {count === 1 ? "move" : "moves"}
        </small>
      </header>
      <div className="web-deck">
        <div className="web-disc" aria-hidden="true">
          <span>{String(index + 1).padStart(2, "0")}</span>
        </div>
        <div className="web-playlist">
          <ol>{tracks.slice(0, 4)}</ol>
          {count > 4 && (
            <details>
              <summary>More exercises ({count - 4})</summary>
              <ol>{tracks.slice(4)}</ol>
            </details>
          )}
        </div>
        <div className="web-actions">
          <Link className="web-go" to={url}>
            <Play size={15} fill="white" />
            Start
          </Link>
          {remove && (
            <div>
              <Link to={"/edit/" + workout.id}>
                <Pencil size={13} />
                Edit
              </Link>
              <button
                aria-label={"Delete " + workout.name}
                title="Delete workout"
                onClick={() => workout.id && remove(workout.id)}
              >
                <Trash2 size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
