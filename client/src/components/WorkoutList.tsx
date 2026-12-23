import { Library } from "./Library";
import { useEffect, useState } from "react";
import { getWorkouts, deleteWorkout } from "../api";
import type { Workout } from "../types";

export const WorkoutList = () => {
  const [workouts, setWorkouts] = useState<Workout[]>([]);

  const [message, setMessage] = useState("Loading workouts…");
  useEffect(() => {
    let gone = false;
    getWorkouts()
      .then((data) => {
        if (!gone) {
          setWorkouts(data);
          setMessage("");
        }
      })
      .catch(() => {
        if (!gone) setMessage("Could not load workouts. Please refresh.");
      });
    return () => {
      gone = true;
    };
  }, []);

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this workout?")) {
      try {
        await deleteWorkout(id);
        setWorkouts((current) => current.filter((w) => w.id !== id));
      } catch {
        alert("Could not delete workout");
      }
    }
  };

  return (
    <Library workouts={workouts} message={message} remove={handleDelete} />
  );
};
