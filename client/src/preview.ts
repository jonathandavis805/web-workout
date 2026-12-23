import { createContext, type ComponentType } from "react";
import type { Workout } from "./types";
import Web from "./themes/web";
import Simple from "./themes/simple";
import Modern from "./themes/modern";
import Goofy from "./themes/goofy";
import "./themes/web.css";
import "./themes/simple.css";
import "./themes/modern.css";
import "./themes/goofy.css";

type Theme = {
  id: string;
  label: string;
  Card?: ComponentType<{
    workout: Workout;
    index: number;
    remove?: (id: number) => void;
  }>;
};

export const themes: Theme[] = [
  { id: "retro", label: "90s · Fitness tape" },
  { id: "web", label: "2000s · Web portal", Card: Web },
  { id: "simple", label: "Simple", Card: Simple },
  { id: "modern", label: "Simple modern", Card: Modern },
  { id: "goofy", label: "Goofy modern", Card: Goofy },
];
export const PreviewContext = createContext(themes[0]);
