import type { EmailLocale } from "../templates/resolve-locale";
import type { FooterLink } from "./email-footer";

// The locale is kept in the signature so every template calls this the same
// way; the only fixed link is the Planner Solverkey home page.
export function footerLinks(
  _locale: EmailLocale,
  leading: FooterLink[] = [],
): FooterLink[] {
  return [
    ...leading,
    { label: "planner.solverkey.es", href: "https://planner.solverkey.es" },
  ];
}
