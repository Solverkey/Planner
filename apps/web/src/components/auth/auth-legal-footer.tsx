import { useTranslation } from "react-i18next";

const links = [
  {
    href: "https://www.solverkey.es/aviso-legal",
    labelKey: "auth:page.legalNotice",
  },
  { href: "https://www.solverkey.es/privacy", labelKey: "auth:page.privacy" },
] as const;

const linkClassName = "transition-colors hover:text-foreground";

export function AuthLegalFooter() {
  const { t } = useTranslation();

  return (
    <footer className="flex justify-center gap-5 px-6 pb-8 text-muted-foreground text-xs">
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClassName}
        >
          {t(link.labelKey)}
        </a>
      ))}
      <a
        href="https://www.solverkey.es"
        target="_blank"
        rel="noopener noreferrer"
        className={linkClassName}
      >
        solverkey.es
      </a>
    </footer>
  );
}
