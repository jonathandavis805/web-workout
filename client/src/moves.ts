import Fuse from "fuse.js";

type Move = {
  name: string;
  aliases: string;
  example: string;
  view: string;
  joint: number[];
  start: number;
  end: number;
};
function move(
  name: string,
  aliases: string,
  example: string,
  joint: number[],
  start: number,
  end: number,
  view = "Side",
): Move {
  return { name, aliases, example, view, joint, start, end };
}
const knee = [23, 25, 27],
  elbow = [11, 13, 15],
  hip = [11, 23, 25],
  arm = [23, 11, 13];
export const moves = [
  move(
    "Squat",
    "air squat bodyweight squats",
    "Stand tall, sit your hips back as if into a chair, then stand.",
    knee,
    165,
    90,
  ),
  move(
    "Sumo squat",
    "wide stance",
    "Take a wide stance with toes turned out. Bend both knees, then stand.",
    knee,
    165,
    95,
  ),
  move(
    "Goblet squat",
    "dumbbell kettlebell",
    "Hold a weight at your chest, lower into a squat, then rise.",
    knee,
    165,
    90,
  ),
  move(
    "Split squat",
    "stationary lunge",
    "Place one foot forward nearest the camera. Lower the back knee, then rise in place.",
    knee,
    160,
    90,
  ),
  move(
    "Reverse lunge",
    "backward lunges",
    "Keep the near foot planted. Step the other foot back, lower, then return.",
    knee,
    165,
    90,
  ),
  move(
    "Chair stand",
    "sit to stand",
    "Start standing in front of a chair. Sit down gently and stand up.",
    knee,
    165,
    95,
  ),
  move(
    "Push-up",
    "pushups press up",
    "From a high plank, bend the elbows to lower your chest. Press back up.",
    elbow,
    160,
    90,
  ),
  move(
    "Incline push-up",
    "bench pushup",
    "Place hands on a stable raised surface. Lower your chest toward it, then press away.",
    elbow,
    160,
    90,
  ),
  move(
    "Wall push-up",
    "wall press",
    "Stand facing a wall with palms against it. Bend your elbows and press away.",
    elbow,
    160,
    100,
  ),
  move(
    "Biceps curl",
    "dumbbell curls",
    "Keep upper arms by your ribs. Curl hands toward shoulders, then lower.",
    elbow,
    160,
    50,
  ),
  move(
    "Hammer curl",
    "neutral grip",
    "With thumbs up and elbows tucked, curl both weights up, then lower.",
    elbow,
    160,
    55,
  ),
  move(
    "Overhead press",
    "shoulder press",
    "Start with weights by your shoulders, press overhead, then lower.",
    elbow,
    80,
    165,
    "Front",
  ),
  move(
    "Lateral raise",
    "side raises",
    "Lift both arms out to shoulder height, then lower to your sides.",
    arm,
    12,
    90,
    "Front",
  ),
  move(
    "Front raise",
    "shoulder raises",
    "From your thighs, lift straight arms forward to shoulder height, then lower.",
    arm,
    10,
    90,
  ),
  move(
    "Jumping jack",
    "star jumps jacks",
    "Jump feet apart as arms sweep overhead. Jump back with arms down.",
    arm,
    15,
    160,
    "Front",
  ),
  move(
    "Good morning",
    "hip hinge",
    "Stand tall with soft knees. Hinge forward at the hips, then return upright.",
    hip,
    165,
    95,
  ),
  move(
    "Glute bridge",
    "hip lifts",
    "Lie face up, knees bent. Lift hips until shoulders, hips and knees align, then lower.",
    hip,
    110,
    170,
  ),
  move(
    "Standing knee raise",
    "march high knees",
    "Lift the knee nearest the camera toward your chest, then lower. Switch sides between sets.",
    hip,
    165,
    90,
  ),
  move(
    "Sit-up",
    "situps abs",
    "Lie back with knees bent. Curl your torso toward your thighs, then lower slowly.",
    hip,
    125,
    45,
  ),
  move(
    "Leg raise",
    "lying leg lifts",
    "Lie on your back with legs extended. Raise legs toward vertical, then lower.",
    hip,
    165,
    90,
  ),
];
const search = new Fuse(moves, {
  keys: ["name", "aliases"],
  threshold: 0.4,
  ignoreLocation: true,
});
export function suggestions(q: string) {
  return q.trim() ? search.search(q.trim()).map((r) => r.item) : moves;
}
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z]/g, "")
    .replace(/s$/, "");
export function lookup(name: string) {
  return moves.find((m) => normalize(m.name) === normalize(name));
}
