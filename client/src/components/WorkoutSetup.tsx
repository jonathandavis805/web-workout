import { Picker } from "./Picker";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createWorkout, getWorkout, updateWorkout } from "../api";
import type { Exercise } from "../types";
import { Plus, X, Save } from "lucide-react";

export const WorkoutSetup = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [name, setName] = useState("");
  const [spotifyUrl, setSpotifyUrl] = useState("");
  const [circuits, setCircuits] = useState(1);
  const [isPublic, setPublic] = useState(false);
  const [exercises, setExercises] = useState<Exercise[]>([
    { name: "", duration: 30, order: 0 },
  ]);
  const [loading, setLoading] = useState(Boolean(id));

  useEffect(() => {
    if (id) {
      getWorkout(parseInt(id))
        .then((data) => {
          setName(data.name);
          setSpotifyUrl(data.spotifyUrl || "");
          setExercises(data.exercises.sort((a, b) => a.order - b.order));
          setCircuits(data.circuits ?? 1);
          setPublic(data.isPublic ?? false);
        })
        .catch((error) => {
          console.error(error);
          alert("Failed to load workout");
          navigate("/");
        })
        .finally(() => setLoading(false));
    }
  }, [id, navigate]);

  const addExercise = () => {
    setExercises([
      ...exercises,
      { name: "", duration: 30, order: exercises.length },
    ]);
  };

  const removeExercise = (index: number) => {
    const newExercises = exercises.filter((_, i) => i !== index);
    setExercises(newExercises.map((ex, i) => ({ ...ex, order: i })));
  };

  const updateExercise = (
    index: number,
    field: keyof Exercise,
    value: string | number,
  ) => {
    const newExercises = [...exercises];
    newExercises[index] = { ...newExercises[index], [field]: value };
    setExercises(newExercises);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return alert("Please enter a workout name");
    if (exercises.length === 0)
      return alert("Please add at least one exercise");

    try {
      const workoutData = { name, circuits, exercises, isPublic, spotifyUrl };
      if (id) {
        await updateWorkout(parseInt(id), workoutData);
      } else {
        await createWorkout(workoutData);
      }
      navigate("/");
    } catch (error) {
      console.error(error);
      alert("Failed to save workout");
    }
  };

  if (loading)
    return <div className="p-8 text-center">Loading workout data...</div>;

  return (
    <div className="editor max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        {id ? "Edit Workout" : "New workout"}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-2 md:grid-cols-[3fr_1fr_1fr] gap-3">
          <div className="col-span-2 md:col-span-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Workout Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              placeholder="e.g., Morning Cardio Circuit"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rounds
            </label>
            <input
              type="number"
              required
              min="1"
              value={circuits || ""}
              onChange={(e) => setCircuits(parseInt(e.target.value))}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#1DB954] focus:border-[#1DB954] outline-none transition"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Make Public
            </label>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                aria-label="Make public"
                onChange={(e) => setPublic(e.target.checked)}
                checked={isPublic}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
              <span className="ml-3 text-sm font-medium text-gray-900 dark:text-gray-300"></span>
            </label>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-800">Exercises</h2>
            <button
              type="button"
              onClick={addExercise}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
            >
              <Plus size={18} /> Add Exercise
            </button>
          </div>

          {exercises.map((exercise, index) => (
            <div
              key={index}
              className="flex gap-4 items-start bg-gray-50 p-4 rounded-lg border border-gray-200"
            >
              <span className="mt-3 text-gray-400 font-mono w-6">
                {index + 1}.
              </span>
              <div className="flex-1 min-w-0 space-y-3">
                <Picker
                  name={exercise.name}
                  change={(name) => updateExercise(index, "name", name)}
                />
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Target type"
                    value={exercise.reps == null ? "Seconds" : "Reps"}
                    onChange={(e) =>
                      setExercises(
                        exercises.map((ex, i) =>
                          i === index
                            ? {
                                ...ex,
                                duration:
                                  Number.isInteger(ex.duration) &&
                                  ex.duration > 0
                                    ? ex.duration
                                    : 30,
                                reps:
                                  e.target.value === "Reps" ? 10 : undefined,
                              }
                            : ex,
                        ),
                      )
                    }
                  >
                    <option>Seconds</option>
                    <option>Reps</option>
                  </select>
                  <input
                    required
                    aria-label="Target"
                    type="number"
                    min="1"
                    className="w-24 border rounded p-2"
                    value={(exercise.reps ?? exercise.duration) || ""}
                    onChange={(e) =>
                      updateExercise(
                        index,
                        exercise.reps == null ? "duration" : "reps",
                        Number(e.target.value),
                      )
                    }
                  />
                </div>
              </div>
              <button
                type="button"
                aria-label={`Remove exercise ${index + 1}`}
                onClick={() => removeExercise(index)}
                className="p-2 text-gray-400 hover:text-red-500 transition"
              >
                <X size={20} />
              </button>
            </div>
          ))}
        </div>

        <div className="pt-6 border-t">
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
          >
            <Save size={24} /> {id ? "Update Workout" : "Save Workout"}
          </button>
        </div>
      </form>
    </div>
  );
};
