import {
  useState,
  useLayoutEffect,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Palette,
  Minus,
} from "lucide-react";
import { PreviewContext, themes } from "./preview";
import "./preview.css";

export function Preview({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    document.querySelector("#root > .min-h-screen")?.scrollTo(0, 0);
  }, [pathname]);
  const [query, setQuery] = useSearchParams();
  const [collapsed, collapse] = useState(false);
  const [last, setLast] = useState(() => {
    const requested = query.get("theme");
    if (requested) return requested;
    try {
      return sessionStorage.getItem("gruuve.preview");
    } catch {
      return null;
    }
  });
  const id = query.get("theme") ?? last;
  const current = Math.max(
    0,
    themes.findIndex((t) => t.id === id),
  );
  const theme = themes[current];
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme.id;
    try {
      sessionStorage.setItem("gruuve.preview", theme.id);
    } catch {
      /* Session storage optional */
    }
  }, [theme]);
  const choose = useCallback(
    (index: number) => {
      const next = themes[(index + themes.length) % themes.length];
      setLast(next.id);
      setQuery(
        (prev) => {
          const updated = new URLSearchParams(prev);
          updated.set("theme", next.id);
          return updated;
        },
        { replace: true, preventScrollReset: true },
      );
    },
    [setQuery],
  );
  useEffect(() => {
    function keyboard(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented || e.repeat)
        return;
      if (
        e.target instanceof HTMLElement &&
        (e.target.isContentEditable ||
          e.target.closest("input,textarea,select,dialog"))
      )
        return;
      if (e.key === "[" || e.key === "]")
        choose(current + (e.key === "]" ? 1 : -1));
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [current, choose]);
  return (
    <PreviewContext.Provider value={theme}>
      {children}
      <aside className="preview-dock" aria-label="Design preview">
        {collapsed ? (
          <button
            type="button"
            aria-label="Show theme switcher"
            onClick={() => collapse(false)}
          >
            <Palette size={20} />
          </button>
        ) : (
          <>
            <button
              type="button"
              aria-label="Previous design"
              title="Previous design  ["
              onClick={() => choose(current - 1)}
            >
              <ChevronLeft size={21} />
            </button>
            <label>
              <span aria-live="polite">
                <small>
                  {current + 1} / {themes.length}
                </small>
                {theme.label}
              </span>
              <ChevronDown size={15} />
              <select
                value={current}
                aria-label="Preview design"
                onChange={(e) => choose(Number(e.target.value))}
              >
                {themes.map((t, i) => (
                  <option key={t.id} value={i}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              aria-label="Next design"
              title="Next design  ]"
              onClick={() => choose(current + 1)}
            >
              <ChevronRight size={21} />
            </button>
            <button
              type="button"
              aria-label="Minimize theme switcher"
              onClick={() => collapse(true)}
            >
              <Minus size={16} />
            </button>
          </>
        )}
      </aside>
    </PreviewContext.Provider>
  );
}
