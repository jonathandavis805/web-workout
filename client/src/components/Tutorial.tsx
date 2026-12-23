import { useEffect, useRef, useState } from "react";
import { CirclePlay, Pause, Play, RotateCcw, X } from "lucide-react";
import { instructions, pose } from "../motion";
import type { Move } from "../tracking";
import "./Tutorial.css";

function Trainer({ name, t }: { name: string; t: number }) {
  const {
    hip,
    head,
    headAngle,
    shoe,
    backShoe,
    angle,
    leg,
    rear,
    arm,
    far,
    front,
    weight,
    prop,
  } = pose(name, t);
  const skin = "#ba603f",
    ink = "#1c2033",
    blue = "#3346db";
  function legs([a, b, c]: typeof leg, back = false) {
    const direction = front && back ? -1 : 1;
    return (
      <g strokeLinecap="round" fill="none">
        <line
          x1={b[0]}
          y1={b[1]}
          x2={c[0]}
          y2={c[1]}
          stroke={back ? "#8f392d" : skin}
          strokeWidth="13"
        />
        <line
          x1={a[0]}
          y1={a[1]}
          x2={b[0]}
          y2={b[1]}
          stroke={back ? "#121628" : ink}
          strokeWidth="19"
        />
        <g
          transform={`translate(${c}) rotate(${back ? backShoe : shoe}) scale(${direction} 1)`}
        >
          <path stroke="white" strokeWidth="13" d="M0 -9V0" />
          <path
            fill={back ? "#cf4122" : "#ff562b"}
            d="M-8 -3 H6 L17 3 V8 H-8Z"
          />
          <path stroke={ink} strokeWidth="3" d="M-7 8H16" />
        </g>
      </g>
    );
  }
  function arms([a, b, c]: typeof arm, back = false) {
    const color = back ? "#913b2a" : skin;
    return (
      <g strokeLinecap="round" strokeLinejoin="round">
        <polyline
          points={a + " " + b + " " + c}
          stroke={color}
          strokeWidth="11"
          fill="none"
        />
        <line
          x1={a[0]}
          y1={a[1]}
          x2={a[0] + (b[0] - a[0]) * 0.35}
          y2={a[1] + (b[1] - a[1]) * 0.35}
          stroke={back ? "#243397" : blue}
          strokeWidth="16"
        />
        <g transform={`translate(${c})`}>
          <circle r="6.5" fill={color} />
          {weight && (
            <g
              transform={name === "Hammer curl" ? "rotate(90)" : undefined}
              fill={ink}
            >
              <rect x="-12" y="-2" width="24" height="4" />
              {[-12, 6].map((x) => (
                <rect key={x} x={x} y="-8" width="6" height="16" rx="2" />
              ))}
              <circle r="4" fill={color} />
            </g>
          )}
        </g>
      </g>
    );
  }
  return (
    <svg
      className="studio"
      viewBox="0 0 360 242"
      role="img"
      aria-label={name + " demonstration"}
    >
      <path d="M0 220H360" stroke="#afa998" />
      <ellipse cx="180" cy="222" rx="116" ry="4" fill="#d7d4c6" />
      {prop === "chair" && (
        <path
          d="M100 219V102M100 154H160V219"
          stroke={ink}
          strokeWidth="6"
          fill="none"
        />
      )}
      {prop === "bench" && (
        <path
          d="M170 220V174H235V220"
          stroke={ink}
          strokeWidth="8"
          fill="none"
        />
      )}
      {prop === "wall" && <path d="M224 220V24" stroke={ink} strokeWidth="8" />}
      {legs(rear, true)}
      {arms(far, true)}
      <g transform={`translate(${hip}) rotate(${angle})`}>
        <path d="M-7 -72H7V-52H-7Z" fill={skin} />
        <path
          d="M-14 3L-17 -51 Q-18 -65 0 -64 Q18 -65 17 -51 L14 3Z"
          fill={blue}
          transform={front ? "scale(1.25 1)" : undefined}
        />
        <path
          d="M-15 -13H15V3H-15Z"
          fill={ink}
          transform={front ? "scale(1.25 1)" : undefined}
        />
        <path d="M-15 -14H15" stroke="#ffd046" strokeWidth="4" />
      </g>
      {legs(leg)}
      <g transform={`translate(${head}) rotate(${headAngle})`}>
        <ellipse rx="13" ry="15" fill={skin} />
        <path d="M-13 5Q-21 -19 0 -18Q15 -18 13 -5H-6L-10 5Z" fill={ink} />
        <path d="M-14 -6H13" stroke="#ffce41" strokeWidth="5" />
        <circle cx={front ? 5 : 8} cy="1" r="1.6" fill={ink} />
        {front ? (
          <circle cx="-5" cy="1" r="1.6" fill={ink} />
        ) : (
          <path d="M12 -2L16 5H11" fill={skin} />
        )}
      </g>
      {arms(arm)}
    </svg>
  );
}

export function Lesson({
  move,
  inline = false,
}: {
  move: Move;
  inline?: boolean;
}) {
  const [playing, play] = useState(
    () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [slow, speed] = useState(false);
  const [time, seek] = useState(0);
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const delta = (now - last) / (slow ? 10000 : 5000);
      last = now;
      seek((prev) => (prev + delta) % 1);
    }, 33);
    return () => clearInterval(timer);
  }, [playing, slow]);
  const phase = time < 0.14 ? 0 : time < 0.58 ? 1 : 2;
  const fraction =
    phase === 0
      ? 0
      : phase === 1
        ? Math.min(1, (time - 0.14) / 0.34)
        : Math.max(0, (0.93 - time) / 0.35);
  const t = (1 - Math.cos(fraction * Math.PI)) / 2;
  return (
    <>
      <Trainer name={move.name} t={t} />
      <div className="lesson-controls">
        <strong>
          <span>0{phase + 1}</span> {instructions[move.name][phase]}
        </strong>
        <input
          type="range"
          aria-label="Demonstration position"
          min="0"
          max="1"
          step=".001"
          value={time}
          onChange={(e) => {
            play(false);
            seek(+e.target.value);
          }}
        />
        <div>
          <button
            type="button"
            aria-label={playing ? "Pause demo" : "Play demo"}
            onClick={() => play(!playing)}
          >
            {playing ? <Pause size={16} /> : <Play size={16} />}
            {playing ? "Pause" : "Play"}
          </button>
          <button
            type="button"
            onClick={() => {
              seek(0);
              play(true);
            }}
            aria-label="Replay"
          >
            <RotateCcw size={18} />
          </button>
          <button
            type="button"
            aria-pressed={slow}
            onClick={() => speed(!slow)}
          >
            ½ speed
          </button>
        </div>
        {!inline && <p>{move.example}</p>}
      </div>
    </>
  );
}

export function Tutorial({ move }: { move: Move }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  if (!instructions[move.name]) return null;
  return (
    <>
      <button
        type="button"
        className="watch"
        onClick={() => {
          setOpen(true);
          ref.current?.showModal();
        }}
      >
        <CirclePlay size={18} />
        Watch demo
      </button>
      <dialog
        className="lesson"
        ref={ref}
        aria-label={move.name + " tutorial"}
        onClose={() => setOpen(false)}
      >
        <header>
          <h2>{move.name}</h2>
          <button
            type="button"
            aria-label="Close demo"
            onClick={() => ref.current?.close()}
          >
            <X />
          </button>
        </header>
        {open && <Lesson key={move.name} move={move} />}
      </dialog>
    </>
  );
}
