import { Tutorial } from "./Tutorial";
import { useId, useState } from "react";
import { lookup, suggestions } from "../moves";
export function Picker({
  name,
  change,
}: {
  name: string;
  change: (name: string) => void;
}) {
  const [open, show] = useState(false);
  const [index, set] = useState(-1);
  const id = useId();
  const options = suggestions(name);
  const selected = lookup(name);
  function choose(value: string) {
    change(value);
    show(false);
    set(-1);
  }
  return (
    <div className="relative">
      <input
        className="w-full border border-slate-300 rounded-lg p-3"
        required
        pattern=".*\S.*"
        role="combobox"
        aria-label="Exercise"
        aria-expanded={open}
        aria-controls={id}
        aria-autocomplete="list"
        aria-activedescendant={open && index >= 0 ? id + index : undefined}
        placeholder="Find a move or type your own"
        autoComplete="off"
        value={name}
        onFocus={() => show(true)}
        onBlur={() => show(false)}
        onChange={(e) => {
          change(e.target.value);
          set(-1);
          show(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") show(false);
          if (e.key === "Enter" && open && options.length) {
            e.preventDefault();
            choose(options[Math.max(0, index)].name);
          }
          if (["ArrowDown", "ArrowUp"].includes(e.key) && options.length) {
            e.preventDefault();
            show(true);
            const next =
              (index + (e.key === "ArrowDown" ? 1 : -1) + options.length) %
              options.length;
            set(next);
            requestAnimationFrame(() =>
              document
                .getElementById(id + next)
                ?.scrollIntoView({ block: "nearest" }),
            );
          }
        }}
      />
      {open && options.length > 0 && (
        <div
          id={id}
          role="listbox"
          className="absolute z-20 bg-white shadow-xl w-full rounded-xl max-h-52 overflow-auto border border-slate-200"
        >
          {options.map((m, i) => (
            <div
              key={m.name}
              role="option"
              id={id + i}
              aria-selected={index === i}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(m.name)}
              className="cursor-pointer p-3 hover:bg-teal-50 aria-selected:bg-teal-100"
            >
              {m.name}
            </div>
          ))}
        </div>
      )}
      {selected ? (
        <>
          <p className="text-sm mt-2">
            <strong>{selected.view} camera · </strong>
            {selected.example}
          </p>
          <Tutorial move={selected} />
        </>
      ) : (
        name && <small>Custom move · Manual tracking</small>
      )}
    </div>
  );
}
