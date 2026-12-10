import { describe, expect, it } from "vite-plus/test";
import { getInvitationEmailSubject } from "../../../apps/api/src/utils/get-invitation-email-subject";

describe("getInvitationEmailSubject", () => {
  it("uses French copy for regional French locales", () => {
    const locale = "fr-FR";
    const inviterName = "Alice";
    const workspaceName = "Équipe produit";

    const subject = getInvitationEmailSubject(
      locale,
      inviterName,
      workspaceName,
    );

    expect(subject).toBe(
      "Alice vous invite à rejoindre Équipe produit sur Planner Solverkey",
    );
  });

  it("keeps the German translation unchanged", () => {
    const locale = "de-DE";
    const inviterName = "Alice";
    const workspaceName = "Produkt";

    const subject = getInvitationEmailSubject(
      locale,
      inviterName,
      workspaceName,
    );

    expect(subject).toBe(
      "Alice hat dich eingeladen, Produkt auf Planner Solverkey beizutreten",
    );
  });

  it("uses Brazilian Portuguese copy for regional Portuguese locales", () => {
    const locale = "pt-BR";
    const inviterName = "Alice";
    const workspaceName = "Equipe produto";

    const subject = getInvitationEmailSubject(
      locale,
      inviterName,
      workspaceName,
    );

    expect(subject).toBe(
      "Alice convidou você para participar de Equipe produto no Planner Solverkey",
    );
  });

  it("uses Japanese copy for Japanese locales", () => {
    const locale = "ja-JP";
    const inviterName = "Alice";
    const workspaceName = "プロダクト";

    const subject = getInvitationEmailSubject(
      locale,
      inviterName,
      workspaceName,
    );

    expect(subject).toBe(
      "Alice さんが Planner Solverkey の「プロダクト」にあなたを招待しました",
    );
  });

  it("uses Traditional Chinese copy for zh-TW", () => {
    expect(getInvitationEmailSubject("zh-TW", "Alice", "產品團隊")).toBe(
      "Alice 邀請你加入 Planner Solverkey 上的 產品團隊",
    );
  });

  it("uses English copy for English locales", () => {
    expect(getInvitationEmailSubject("en-US", "Alice", "Product")).toBe(
      "Alice invited you to join Product on Planner Solverkey",
    );
  });

  it("uses Spanish copy for Spanish locales", () => {
    expect(getInvitationEmailSubject("es-ES", "Alice", "Producto")).toBe(
      "Alice te ha invitado a unirte a Producto en Planner Solverkey",
    );
  });

  it.each([null, "xx", "ko-KR"])(
    "falls back to Spanish for a missing or unsupported locale (%j)",
    (locale) => {
      expect(getInvitationEmailSubject(locale, "Alice", "Producto")).toBe(
        "Alice te ha invitado a unirte a Producto en Planner Solverkey",
      );
    },
  );
});
