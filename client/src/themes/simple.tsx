import { Link } from "react-router-dom";
import { ChevronDown, Play, Pencil, Trash2 } from "lucide-react";
import type { Workout } from "../types";

export default function SimpleWorkout({
  workout,
  remove,
}: {
  workout: Workout;
  index: number;
  remove?: (id: number) => void;
}) {
  const { name, exercises, id } = workout;
  const rounds = workout.circuits || 1;
  const preview = exercises.map((exercise) => exercise.name).join(", ");
  return (
    <article className="simple-row">
      <Link
        to={`/workout/${id}`}
        className="simple-play"
        aria-label={`Start ${name}`}
        title="Start"
      >
        <Play size={16} fill="currentColor" />
      </Link>
      <details>
        <summary>
          <span className="simple-name">{name}</span>
          <span className="simple-description">{preview}</span>
          <span className="simple-rounds">
            {rounds} {rounds === 1 ? "round" : "rounds"}
            <ChevronDown size={16} />
          </span>
        </summary>
        <ol>
          {exercises.map((exercise, i) => (
            <li key={exercise.id ?? i}>
              <span>{exercise.name}</span>
              <span>
                {exercise.reps
                  ? exercise.reps + " reps"
                  : exercise.duration + " sec"}
              </span>
            </li>
          ))}
        </ol>
      </details>
      {remove && (
        <div className="simple-actions">
          <Link to={`/edit/${id}`} aria-label={`Edit ${name}`} title="Edit">
            <Pencil size={16} />
          </Link>
          <button
            onClick={() => id && remove(id)}
            aria-label={`Delete ${name}`}
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      )}
    </article>
  );
}
