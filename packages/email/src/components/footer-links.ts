import type { EmailLocale } from "../templates/resolve-locale";
import type { FooterLink } from "./email-footer";

const labels: Record<EmailLocale, { legalNotice: string; privacy: string }> = {
  es: { legalNotice: "Aviso legal", privacy: "Privacidad" },
  en: { legalNotice: "Legal notice", privacy: "Privacy" },
  de: { legalNotice: "Impressum", privacy: "Datenschutz" },
  vi: { legalNotice: "Thông báo pháp lý", privacy: "Quyền riêng tư" },
  ja: { legalNotice: "法的通知", privacy: "プライバシー" },
  "zh-tw": { legalNotice: "法律聲明", privacy: "隱私權" },
};

export function footerLinks(
  locale: EmailLocale,
  leading: FooterLink[] = [],
): FooterLink[] {
  const copy = labels[locale];

  return [
    ...leading,
    { label: "planner.solverkey.es", href: "https://planner.solverkey.es" },
    {
      label: copy.legalNotice,
      href: "https://www.solverkey.es/aviso-legal",
    },
    { label: copy.privacy, href: "https://www.solverkey.es/privacy" },
  ];
}
