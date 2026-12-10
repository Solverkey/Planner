import type { AppLocale } from "@i18n/resources";

// Planner Solverkey is a Spanish instance: the interface starts in Spanish
// whatever the browser language is, and a user's saved language still wins.
// Tests keep English because the inherited suites assert the en-US copy.
export const instanceLocale: AppLocale =
  import.meta.env.MODE === "test" ? "en-US" : "es-ES";
