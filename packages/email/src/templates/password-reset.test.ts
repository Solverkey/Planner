import { render } from "react-email";
import { createElement } from "react";
import { describe, expect, it } from "vite-plus/test";
import PasswordResetEmail from "./password-reset";

describe("PasswordResetEmail", () => {
  it("renders Japanese copy for a Japanese locale", async () => {
    const html = await render(
      createElement(PasswordResetEmail, {
        resetLink: "https://kaneo.example/reset",
        locale: "ja-JP",
      }),
    );
    expect(html).toContain("パスワードのリセット");
    expect(html).toContain("Planner Solverkey セキュリティメール");
  });

  it("renders Traditional Chinese copy for a zh-TW locale", async () => {
    const html = await render(
      createElement(PasswordResetEmail, {
        resetLink: "https://kaneo.example/reset",
        locale: "zh-TW",
      }),
    );
    expect(html).toContain("重設密碼");
    expect(html).toContain("Planner Solverkey 安全性通知");
  });

  it("renders Spanish copy when the recipient has no locale", async () => {
    const html = await render(
      createElement(PasswordResetEmail, {
        resetLink: "https://kaneo.example/reset",
        userName: "Lucía",
      }),
    );
    expect(html).toContain("Restablece tu contraseña");
    expect(html).toContain("Hola, Lucía:");
    expect(html).toContain("Correo de seguridad de Planner Solverkey");
    expect(html).not.toContain("Kaneo");
  });
});
