import { render } from "react-email";
import { createElement } from "react";
import { describe, expect, it } from "vite-plus/test";
import AccountPasswordEmail from "./account-password";

const link = "https://kaneo.example/api/auth/reset-password/abc";

describe("AccountPasswordEmail", () => {
  it("invites a new account to set a password instead of resetting one", async () => {
    const html = await render(
      createElement(AccountPasswordEmail, {
        purpose: "setup",
        passwordLink: link,
        userName: "Maya",
        email: "maya@example.com",
        instance: "kaneo.example",
        locale: "en",
      }),
    );
    expect(html).toContain("Set up your Planner Solverkey account");
    expect(html).toContain("expires in 2 days");
    expect(html).toContain("an administrator of kaneo.example");
    expect(html).not.toContain("Reset");
    expect(html).toContain(link);
  });

  it("explains an administrator-sent reset link in German", async () => {
    const html = await render(
      createElement(AccountPasswordEmail, {
        purpose: "reset",
        passwordLink: link,
        locale: "de-DE",
      }),
    );
    expect(html).toContain("Neues Passwort festlegen");
    expect(html).toContain("1 Stunde");
  });

  it("defaults to Spanish when the recipient has no locale", async () => {
    const html = await render(
      createElement(AccountPasswordEmail, {
        purpose: "setup",
        passwordLink: link,
        userName: "Lucía",
        email: "lucia@example.com",
        instance: "planner.example",
      }),
    );
    expect(html).toContain('lang="es"');
    expect(html).toContain("Configura tu cuenta de Planner Solverkey");
    expect(html).toContain("caduca en 2 días");
    expect(html).toContain("un administrador de planner.example");
    expect(html).not.toContain("Kaneo");
  });
});
