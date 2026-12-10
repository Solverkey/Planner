import { Check, Circle, CircleDot, Search } from "lucide-react";

export const DEFAULT_COLUMNS = [
  { id: "to-do", name: "Pendiente", icon: Circle },
  { id: "in-progress", name: "En progreso", icon: CircleDot },
  { id: "in-review", name: "En revisión", icon: Search },
  { id: "done", name: "Hecho", icon: Check },
] as const;

// Default column names used before the Spanish rename, still treated as
// untouched defaults so they get translated instead of shown verbatim.
export const LEGACY_DEFAULT_COLUMN_NAMES: Record<string, string> = {
  "to-do": "To Do",
  "in-progress": "In Progress",
  "in-review": "In Review",
  done: "Done",
};
