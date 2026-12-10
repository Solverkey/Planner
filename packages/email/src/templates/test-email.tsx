import React from "react";
import { EmailFooter } from "../components/email-footer";
import { EmailIntro } from "../components/email-intro";
import { EmailNote } from "../components/email-note";
import { EmailShell } from "../components/email-shell";
import { footerLinks } from "../components/footer-links";
import {
  type RequestContext,
  RequestDetails,
} from "../components/request-details";

void React;

// Only instance administrators receive this diagnostic, so it uses the
// instance's default language (Spanish) rather than a per-user locale.
export type TestEmailProps = Pick<
  RequestContext,
  "email" | "instance" | "requestedAt"
>;

const copy = {
  preview:
    "El correo saliente de tu instancia de Planner Solverkey funciona correctamente.",
  title: "Tu configuración de correo funciona",
  subtitle:
    "Un administrador ha enviado esta prueba desde la página Sistema. Si puedes leerla, tu instancia de Planner Solverkey puede enviar correos.",
  noteTitle: "No tienes que hacer nada más",
  note: "Puedes eliminar este correo. No contiene enlaces y no cambia nada en Planner Solverkey.",
  footer: "Correo de prueba de Planner Solverkey",
};

const TestEmail = ({ email, instance, requestedAt }: TestEmailProps) => (
  <EmailShell title={copy.title} preview={copy.preview} lang="es">
    <EmailIntro title={copy.title} subtitle={copy.subtitle} />
    <RequestDetails
      locale="es"
      email={email}
      instance={instance}
      requestedAt={requestedAt}
    />
    <EmailNote title={copy.noteTitle}>{copy.note}</EmailNote>
    <EmailFooter title={copy.footer} links={footerLinks("es")} />
  </EmailShell>
);

TestEmail.PreviewProps = {
  email: "maya@example.com",
  instance: "kaneo.example.com",
  requestedAt: "2026-10-26T09:30:00.000Z",
} as TestEmailProps;

export default TestEmail;
