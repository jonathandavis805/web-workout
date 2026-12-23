import { Link } from "react-router-dom";
import { Pencil, Trash2, ArrowUpRight } from "lucide-react";
import type { Workout } from "../types";

function Buddy({ kind }: { kind: number }) {
  const lifted = kind === 1;
  const leap = kind === 2;
  return (
    <svg aria-hidden="true" viewBox="0 0 300 226" fill="none" className="buddy">
      <ellipse
        cx="150"
        cy="208"
        rx="87"
        ry="7"
        fill="currentColor"
        opacity=".09"
      />
      <g className="buddy-body">
        <g stroke="currentColor" strokeLinecap="round" strokeWidth="11">
          <path
            d={
              leap
                ? "M117 143Q87 175 60 144M180 144Q212 174 239 141"
                : lifted
                  ? "M129 142L110 196M172 144L195 196"
                  : "M131 149Q151 180 116 192M166 141Q208 149 220 122"
            }
          />
          <path
            d={
              leap
                ? "M104 109Q45 100 47 54M195 106Q245 92 253 54"
                : lifted
                  ? "M106 114Q40 147 52 73M188 115Q256 148 248 73"
                  : "M94 100Q61 137 48 84M187 102Q235 81 226 45"
            }
          />
        </g>
        {lifted &&
          [52, 248].map((x) => (
            <g key={x} transform={`translate(${x} 67)`} fill="#6739c2">
              <rect x="-26" y="-5" width="52" height="10" rx="5" />
              <rect x="-23" y="-18" width="13" height="36" rx="6" />
              <rect x="10" y="-18" width="13" height="36" rx="6" />
            </g>
          ))}
        {[
          leap ? [47, 53] : lifted ? [52, 70] : [48, 82],
          leap ? [253, 53] : lifted ? [248, 70] : [226, 45],
        ].map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="10"
            stroke="currentColor"
            strokeWidth="3"
            fill="white"
          />
        ))}
        {(leap
          ? [
              [60, 144, -55],
              [239, 141, 50],
            ]
          : lifted
            ? [
                [110, 196, 0],
                [195, 196, 0],
              ]
            : [
                [116, 192, 12],
                [220, 122, -50],
              ]
        ).map(([x, y, r], i) => (
          <g
            key={i}
            transform={`translate(${x} ${y}) rotate(${r}) scale(${i ? 1 : -1} 1)`}
            stroke="currentColor"
            strokeWidth="3"
          >
            <path fill="white" d="M-11 -7Q-2 -12 10 -6L27 0Q33 3 31 10H-12Z" />
            <path d="M-11 5H31M11 -5L8 0M17 -3L15 1" />
          </g>
        ))}
        <g
          transform={
            leap
              ? "rotate(8 150 100)"
              : lifted
                ? "rotate(4 150 100)"
                : "rotate(-14 150 100)"
          }
        >
          <path
            fill="var(--buddy)"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinejoin="round"
            d={
              leap
                ? "M143 31Q151 15 161 31L179 63L219 54Q242 51 227 73L206 103L230 131Q245 151 219 148L180 140L165 165Q154 184 141 165L125 141L85 147Q58 153 73 129L94 101L72 73Q58 52 83 55L124 64Z"
                : lifted
                  ? "M99 147C76 130 75 96 95 71C102 59 93 24 138 25C213 21 244 94 198 143C175 165 125 167 99 147Z"
                  : "M93 63C120 16 198 14 217 82C236 149 158 184 104 148C79 132 73 99 93 63Z"
            }
          />
          {!leap && (
            <path
              d="M90 73Q140 59 213 70"
              stroke="var(--band)"
              strokeWidth="16"
            />
          )}
          <g stroke="currentColor" strokeWidth="3" fill="white">
            {[135, 166].map((x) => (
              <ellipse key={x} cx={x} cy="93" rx="16" ry="21" />
            ))}
          </g>
          <g fill="currentColor">
            {[135, 166].map((x) => (
              <ellipse
                key={x}
                cx={x + (lifted ? -3 : 4)}
                cy="95"
                rx="7"
                ry="11"
              />
            ))}
            <path d="M131 120Q150 126 170 118C168 147 136 149 131 120Z" />
          </g>
          <path fill="#ff6591" d="M140 136Q149 126 162 136Q151 146 140 136Z" />
        </g>
        <path
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          d="M84 34L72 20M75 46L60 40M238 94L262 86M240 105L258 108"
        />
        <path
          fill="#fff"
          d="M201 7L207 21L220 26L207 32L201 45L196 32L181 26L196 21Z"
        />
      </g>
    </svg>
  );
}

export default function Goofy({
  workout,
  index,
  remove,
}: {
  workout: Workout;
  index: number;
  remove?: (id: number) => void;
}) {
  const { name, id, exercises } = workout;
  const rounds = workout.circuits || 1;
  const kind = index % 3;
  return (
    <article className={"pal pal-" + kind}>
      <div className="pal-buttons">
        {remove && (
          <>
            <Link to={"/edit/" + id} aria-label={"Edit " + name} title="Edit">
              <Pencil size={16} />
            </Link>
            <button
              type="button"
              aria-label={"Delete " + name}
              title="Delete"
              onClick={() => id && remove(id)}
            >
              <Trash2 size={16} />
            </button>
          </>
        )}
      </div>
      <div className="pal-title">
        <p>
          {rounds} {rounds === 1 ? "round" : "rounds"} · {exercises.length}{" "}
          {exercises.length === 1 ? "move" : "moves"}
        </p>
        <h2>{name}</h2>
      </div>
      <Buddy kind={kind} />
      <div className="pal-exercises">
        {exercises.slice(0, 3).map((e, i) => (
          <span key={i}>
            {e.name} <b>{e.reps ? e.reps + "×" : e.duration + "s"}</b>
          </span>
        ))}
        {exercises.length > 3 && (
          <details>
            <summary>+{exercises.length - 3} more</summary>
            {exercises.slice(3).map((e, i) => (
              <span key={i}>
                {e.name} <b>{e.reps ? e.reps + "×" : e.duration + "s"}</b>
              </span>
            ))}
          </details>
        )}
      </div>
      <Link className="pal-start" to={"/workout/" + id}>
        Start <ArrowUpRight size={20} strokeWidth={3} />
      </Link>
    </article>
  );
}
