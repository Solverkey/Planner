import { render } from "react-email";
import { createElement } from "react";
import { describe, expect, it } from "vite-plus/test";
import EmailVerificationEmail from "./email-verification";

describe("EmailVerificationEmail", () => {
  it("asks the person to confirm their address", async () => {
    const html = await render(
      createElement(EmailVerificationEmail, {
        verificationLink: "https://kaneo.example/api/auth/verify-email?token=x",
        locale: "ja-JP",
      }),
    );
    expect(html).toContain("メールアドレスの確認");
    expect(html).toContain("verify-email?token=x");
  });

  it("defaults to Spanish", async () => {
    const html = await render(
      createElement(EmailVerificationEmail, {
        verificationLink: "https://kaneo.example/api/auth/verify-email?token=x",
        email: "lucia@example.com",
        requestedBy: "sign-up",
      }),
    );
    expect(html).toContain("Confirma tu dirección de correo electrónico");
    expect(html).toContain("tu cuenta de Planner Solverkey");
    expect(html).toContain("alguien ha creado una cuenta en Planner Solverkey");
    expect(html).not.toContain("Kaneo");
  });
});
