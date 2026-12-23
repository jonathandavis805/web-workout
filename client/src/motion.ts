type Point = [number, number];
type Limb = [Point, Point, Point];
const radians = Math.PI / 180;
// Screen coordinates, angles clockwise from vertical.
function reach([x, y]: Point, degrees: number, length: number): Point {
  const angle = degrees * radians;
  return [x + Math.sin(angle) * length, y - Math.cos(angle) * length];
}
function between(a: Point, b: Point, t: number): Point {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}
// Place the joint on the circle intersection while keeping feet/hands planted.
function bend(a: Point, b: Point, length: number, side = 1): Limb {
  const mid = between(a, b, 0.5);
  const x = b[0] - a[0],
    y = b[1] - a[1],
    d = Math.hypot(x, y);
  const k =
    (side * Math.sqrt(Math.max(0, length ** 2 - (d * d) / 4))) / (d || 1);
  return [a, [mid[0] - y * k, mid[1] + x * k], b];
}
function chain(a: Point, first: number, second: number, length: number): Limb {
  const joint = reach(a, first, length);
  return [a, joint, reach(joint, second, length)];
}

export const instructions: Record<string, [string, string, string]> = {
  Squat: ["Stand tall", "Sit back and bend your knees", "Stand tall again"],
  "Sumo squat": [
    "Set a wide stance",
    "Lower between your feet",
    "Rise to standing",
  ],
  "Goblet squat": [
    "Hold the weight at your chest",
    "Sit back with the weight close",
    "Drive up to standing",
  ],
  "Split squat": [
    "Stagger your feet",
    "Lower your rear knee",
    "Rise without stepping",
  ],
  "Reverse lunge": [
    "Stand tall",
    "Step back and lower",
    "Step forward to stand",
  ],
  "Chair stand": [
    "Stand in front of a chair",
    "Sit down gently",
    "Stand up again",
  ],
  "Push-up": [
    "Start in a high plank",
    "Lower your chest",
    "Press the floor away",
  ],
  "Incline push-up": [
    "Place hands on the bench",
    "Bring your chest toward the bench",
    "Press away",
  ],
  "Wall push-up": [
    "Place palms on the wall",
    "Bend your elbows",
    "Press away from the wall",
  ],
  "Biceps curl": [
    "Start with palms forward",
    "Curl toward your shoulders",
    "Lower slowly",
  ],
  "Hammer curl": [
    "Face your palms inward",
    "Curl with thumbs up",
    "Lower slowly",
  ],
  "Overhead press": [
    "Start at shoulder height",
    "Press overhead",
    "Lower to your shoulders",
  ],
  "Lateral raise": [
    "Arms by your sides",
    "Lift out to shoulder height",
    "Lower both arms",
  ],
  "Front raise": [
    "Start at your thighs",
    "Raise both arms forward",
    "Lower to your thighs",
  ],
  "Jumping jack": [
    "Feet together, arms down",
    "Jump wide, arms overhead",
    "Jump back together",
  ],
  "Good morning": ["Soften your knees", "Hinge at your hips", "Return upright"],
  "Glute bridge": [
    "Lie back with knees bent",
    "Lift your hips",
    "Lower to the mat",
  ],
  "Standing knee raise": ["Stand tall", "Lift one knee", "Lower the foot"],
  "Sit-up": [
    "Lie back with knees bent",
    "Curl toward your thighs",
    "Roll down slowly",
  ],
  "Leg raise": [
    "Lie back with legs long",
    "Lift your legs together",
    "Lower slowly",
  ],
};

export function pose(name: string, t: number) {
  let hip: Point = [180, 132],
    angle = 0;
  let leg: Limb = chain(hip, 176, 184, 40),
    rear: Limb | undefined;
  let front = false;
  let armAngles = [170, 155];
  let hand: Point | undefined;
  let weight = false;
  let shoe = 0,
    backShoe = 0;
  let prop: "chair" | "bench" | "wall" | undefined;
  const floor = 211;
  switch (name) {
    case "Squat":
    case "Chair stand":
    case "Goblet squat": {
      const foot: Point = [186, floor];
      const knee = reach(foot, 4 + 19 * t, 40);
      hip = reach(knee, -10 - 61 * t, 40);
      leg = [hip, knee, foot];
      angle = 32 * t;
      armAngles = [168 - 78 * t, 162 - 72 * t];
      if (name === "Chair stand") prop = "chair";
      if (name === "Goblet squat") {
        weight = true;
        armAngles = [152 + angle, 12 + angle];
      }
      break;
    }
    case "Split squat":
    case "Reverse lunge": {
      const step = name === "Split squat" ? 1 : Math.min(1, t * 3);
      const depth = name === "Split squat" ? t : Math.max(0, (t - 0.33) / 0.67);
      hip = [211 - step * 32 - 6 * depth, 132 + step * 9 + 31 * depth];
      angle = 10 * depth;
      leg = bend(hip, [216, floor], 40, -1);
      rear = bend(hip, [204 - step * 69, floor - 8 * step], 40, -1);
      backShoe = 50 * step;
      armAngles = [155, 10];
      break;
    }
    case "Sumo squat":
    case "Jumping jack":
    case "Overhead press":
    case "Lateral raise": {
      front = true;
      const jack = name === "Jumping jack",
        sumo = name === "Sumo squat";
      const lift = jack ? 13 * Math.sin(t * Math.PI) : 0;
      const width = sumo ? 48 : jack ? 10 + 39 * t : 19;
      hip = [
        180,
        floor -
          lift -
          Math.sqrt(80 ** 2 - (width - 9) ** 2) +
          (sumo ? 30 * t : 1),
      ];
      leg = bend([189, hip[1]], [180 + width, floor - lift], 40, -1);
      if (sumo) armAngles = [154, 336];
      else if (name === "Overhead press") {
        armAngles = [98 - 87 * t, 5];
        weight = true;
      } else {
        const a = 166 - (jack ? 143 : 76) * t;
        armAngles = [a, a];
        weight = !jack;
      }
      break;
    }
    case "Push-up":
    case "Incline push-up":
    case "Wall push-up": {
      const wall = name === "Wall push-up",
        bench = name === "Incline push-up";
      const foot: Point = wall ? [131, 211] : [88, 211];
      angle = wall ? 12 + 13 * t : bench ? 46 + 15 * t : 64 + 18 * t;
      const knee = reach(foot, angle, 40);
      hip = reach(knee, angle, 40);
      leg = [hip, knee, foot];
      hand = wall ? [215, 81] : bench ? [187, 168] : [210, 216];
      prop = wall ? "wall" : bench ? "bench" : undefined;
      break;
    }
    case "Biceps curl":
    case "Hammer curl":
      armAngles = [176, 154 - 128 * t];
      weight = true;
      break;
    case "Front raise":
      armAngles = [170 - 80 * t, 170 - 80 * t];
      weight = true;
      break;
    case "Good morning":
      hip = [180 - 22 * t, 133 + 6 * t];
      angle = 67 * t;
      leg = bend(hip, [182, floor], 40, -1);
      armAngles = [angle + 142, angle - 16];
      break;
    case "Standing knee raise":
      rear = leg;
      leg = chain(hip, 176 - 86 * t, 184, 40);
      armAngles = [154, 5];
      break;
    case "Glute bridge":
    case "Sit-up":
    case "Leg raise": {
      const bridge = name === "Glute bridge",
        lift = name === "Leg raise";
      angle = bridge ? -90 - 20 * t : lift ? -90 : -90 + 68 * t;
      hip = bridge ? reach([108, 204], angle + 180, 57) : [165, 204];
      if (lift) shoe = backShoe = -90 - 86 * t;
      leg = lift
        ? chain(hip, 90 - 86 * t, 90 - 86 * t, 40)
        : bend(hip, [bridge ? 199 : 218, 211], 40, -1);
      armAngles = name === "Sit-up" ? [72, 64] : [90, 90];
      break;
    }
  }
  const shoulder = reach(hip, angle, 57);
  const headAngle = name === "Glute bridge" ? -90 : angle;
  const head = reach(shoulder, headAngle, 21);
  const arm = hand
    ? bend(shoulder, hand, 29)
    : chain(
        front ? [197, shoulder[1]] : shoulder,
        armAngles[0],
        armAngles[1],
        29,
      );
  const other = (limb: Limb): Limb =>
    limb.map(([x, y]) => [front ? 360 - x : x - 6, y]) as Limb;
  return {
    hip,
    shoulder,
    head,
    headAngle,
    shoe,
    backShoe,
    angle,
    front,
    leg,
    rear: rear ?? other(leg),
    arm,
    far: other(arm),
    weight,
    prop,
  };
}
