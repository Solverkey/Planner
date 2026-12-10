import { render } from "react-email";
import { createElement } from "react";
import { describe, expect, it } from "vite-plus/test";
import MagicLinkEmail from "./magic-link";

describe("MagicLinkEmail", () => {
  it("renders Japanese copy for a Japanese locale", async () => {
    const html = await render(
      createElement(MagicLinkEmail, {
        magicLink: "https://kaneo.example/auth",
        locale: "ja-JP",
      }),
    );
    expect(html).toContain("Planner Solverkey にサインイン");
    expect(html).toContain("Planner Solverkey セキュリティメール");
  });

  it("renders Traditional Chinese copy for a zh-TW locale", async () => {
    const html = await render(
      createElement(MagicLinkEmail, {
        magicLink: "https://kaneo.example/auth",
        locale: "zh-TW",
      }),
    );
    expect(html).toContain("登入 Planner Solverkey");
    expect(html).toContain("Planner Solverkey 安全性通知");
  });

  it.each([null, "es-ES", "fr-FR"])(
    "renders Spanish copy for locale %j",
    async (locale) => {
      const html = await render(
        createElement(MagicLinkEmail, {
          magicLink: "https://kaneo.example/auth",
          locale,
          email: "lucia@example.com",
        }),
      );
      expect(html).toContain('lang="es"');
      expect(html).toContain("Iniciar sesión en Planner Solverkey");
      expect(html).toContain("Correo de seguridad de Planner Solverkey");
      expect(html).toContain(
        "alguien ha solicitado iniciar sesión en Planner Solverkey",
      );
      expect(html).not.toContain("Kaneo");
    },
  );
});
