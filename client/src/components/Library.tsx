import { useContext } from "react";
import { PreviewContext } from "../preview";
import { Print } from "./Cover";
import { Link, NavLink } from "react-router-dom";
import { Pencil, Play, Plus, Trash2, Tv } from "lucide-react";
import type { Workout } from "../types";

export function Masthead() {
  return (
    <header className="mast">
      <Link to="/" className="brand" aria-label="Gruuve home">
        <img width="36" height="36" src="/gruuve.svg" alt="" />
        gruuve
      </Link>
      <nav>
        <NavLink to="/">Workouts</NavLink>
        <NavLink to="/browse">Browse</NavLink>
        <NavLink to="/stats">Activity</NavLink>
      </nav>
      <NavLink className="pair" to="/tv">
        <Tv size={18} /> Pair TV
      </NavLink>
    </header>
  );
}

export function Library({
  workouts,
  message,
  remove,
}: {
  workouts: Workout[];
  message: string;
  remove?: (id: number) => void;
}) {
  const { Card } = useContext(PreviewContext);
  return (
    <main className="library">
      <div className="heading">
        <h1>{remove ? "My workouts" : "Browse workouts"}</h1>
        {remove && (
          <Link className="primary" to="/create">
            <Plus size={20} />
            New workout
          </Link>
        )}
      </div>
      <div className="shelves">
        {workouts.map((w, i) => {
          if (Card)
            return <Card key={w.id} workout={w} index={i} remove={remove} />;
          const rounds = w.circuits || 1;
          const count = w.exercises.length;
          return (
            <article className="sleeve" key={w.id}>
              <Link
                className="art"
                to={"/workout/" + w.id}
                aria-label={"Open " + w.name}
              >
                <Print id={w.id || i + 1} />
                <span>VOL. {String(i + 1).padStart(2, "0")}</span>
              </Link>
              <div className="credits">
                <div className="metadata">
                  {rounds} {rounds === 1 ? "round" : "rounds"} <b>◆</b> {count}{" "}
                  {count === 1 ? "move" : "moves"}
                </div>
                <h2>{w.name}</h2>
                <ol>
                  {w.exercises.slice(0, 3).map((e, j) => (
                    <li key={j}>
                      <small>0{j + 1}</small>
                      <span>{e.name}</span>
                      <strong>
                        {e.reps ? e.reps + " reps" : e.duration + " sec"}
                      </strong>
                    </li>
                  ))}
                </ol>
                {count > 3 && (
                  <details>
                    <summary>+ {count - 3} more</summary>
                    {w.exercises.slice(3).map((e, j) => (
                      <p key={j}>
                        {e.name} ·{" "}
                        {e.reps ? e.reps + " reps" : e.duration + " sec"}
                      </p>
                    ))}
                  </details>
                )}
                <footer>
                  <Link className="start" to={"/workout/" + w.id}>
                    <Play size={15} fill="currentColor" />
                    Start
                  </Link>
                  {remove && (
                    <>
                      <Link className="edit" to={"/edit/" + w.id}>
                        <Pencil size={15} />
                        Edit
                      </Link>
                      <button
                        aria-label={"Delete " + w.name}
                        onClick={() => w.id && remove(w.id)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </>
                  )}
                </footer>
              </div>
            </article>
          );
        })}
      </div>
      {!workouts.length && (
        <div className="empty">
          {message ||
            (remove
              ? "Create your first workout to get started."
              : "No public workouts yet.")}
        </div>
      )}
    </main>
  );
}
