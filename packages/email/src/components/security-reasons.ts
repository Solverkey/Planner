import type { EmailLocale } from "../templates/resolve-locale";

type Reason = (email: string, instance?: string) => string;

export const signInReason: Record<EmailLocale, Reason> = {
  es: (email, instance = "Planner Solverkey") =>
    `Enviado a ${email} porque alguien ha solicitado iniciar sesión en ${instance}.`,
  en: (email, instance = "Planner Solverkey") =>
    `Sent to ${email} because someone asked to sign in to ${instance}.`,
  de: (email, instance = "Planner Solverkey") =>
    `Gesendet an ${email}, weil jemand eine Anmeldung bei ${instance} angefordert hat.`,
  vi: (email, instance = "Planner Solverkey") =>
    `Đã gửi đến ${email} vì có người yêu cầu đăng nhập vào ${instance}.`,
  ja: (email, instance = "Planner Solverkey") =>
    `${instance} へのサインインがリクエストされたため、${email} に送信しました。`,
  "zh-tw": (email, instance = "Planner Solverkey") =>
    `因為有人要求登入 ${instance}，所以寄送至 ${email}。`,
};

export const signUpReason: Record<EmailLocale, Reason> = {
  es: (email, instance = "Planner Solverkey") =>
    `Enviado a ${email} porque alguien ha creado una cuenta en ${instance} con esta dirección.`,
  en: (email, instance = "Planner Solverkey") =>
    `Sent to ${email} because someone created an account on ${instance} with this address.`,
  de: (email, instance = "Planner Solverkey") =>
    `Gesendet an ${email}, weil jemand mit dieser Adresse ein Konto bei ${instance} erstellt hat.`,
  vi: (email, instance = "Planner Solverkey") =>
    `Đã gửi đến ${email} vì có người đã tạo tài khoản trên ${instance} bằng địa chỉ này.`,
  ja: (email, instance = "Planner Solverkey") =>
    `このアドレスで ${instance} のアカウントが作成されたため、${email} に送信しました。`,
  "zh-tw": (email, instance = "Planner Solverkey") =>
    `因為有人使用這個地址在 ${instance} 建立了帳號，所以寄送至 ${email}。`,
};

export const passwordResetReason: Record<EmailLocale, Reason> = {
  es: (email, instance = "Planner Solverkey") =>
    `Enviado a ${email} porque alguien ha solicitado restablecer la contraseña en ${instance}.`,
  en: (email, instance = "Planner Solverkey") =>
    `Sent to ${email} because someone asked to reset the password on ${instance}.`,
  de: (email, instance = "Planner Solverkey") =>
    `Gesendet an ${email}, weil jemand bei ${instance} das Zurücksetzen des Passworts angefordert hat.`,
  vi: (email, instance = "Planner Solverkey") =>
    `Đã gửi đến ${email} vì có người yêu cầu đặt lại mật khẩu trên ${instance}.`,
  ja: (email, instance = "Planner Solverkey") =>
    `${instance} でパスワードのリセットがリクエストされたため、${email} に送信しました。`,
  "zh-tw": (email, instance = "Planner Solverkey") =>
    `因為有人要求在 ${instance} 重設密碼，所以寄送至 ${email}。`,
};

export const administratorReason: Record<EmailLocale, Reason> = {
  es: (email, instance = "Planner Solverkey") =>
    `Enviado a ${email} porque un administrador de ${instance} ha solicitado este envío.`,
  en: (email, instance = "Planner Solverkey") =>
    `Sent to ${email} because an administrator of ${instance} asked Planner Solverkey to send it.`,
  de: (email, instance = "Planner Solverkey") =>
    `Gesendet an ${email}, weil eine Administratorin oder ein Administrator von ${instance} diese E-Mail angefordert hat.`,
  vi: (email, instance = "Planner Solverkey") =>
    `Đã gửi đến ${email} vì quản trị viên của ${instance} đã yêu cầu Planner Solverkey gửi email này.`,
  ja: (email, instance = "Planner Solverkey") =>
    `${instance} の管理者がこのメールの送信をリクエストしたため、${email} に送信しました。`,
  "zh-tw": (email, instance = "Planner Solverkey") =>
    `因為 ${instance} 的管理員要求 Planner Solverkey 寄送這封郵件，所以寄送至 ${email}。`,
};
