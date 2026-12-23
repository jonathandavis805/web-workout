import { Library } from "./Library";
import { useEffect, useState } from "react";
import { getPublicWorkouts } from "../api";
import type { Workout } from "../types";

export const PublicWorkoutList = () => {
  const [workouts, setWorkouts] = useState<Workout[]>([]);

  const [message, setMessage] = useState("Loading workouts…");
  useEffect(() => {
    let gone = false;
    getPublicWorkouts()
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

  return <Library workouts={workouts} message={message} />;
};
