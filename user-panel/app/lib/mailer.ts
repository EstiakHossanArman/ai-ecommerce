import nodemailer from "nodemailer";

let transport: ReturnType<typeof nodemailer.createTransport> | null = null;
const escapeHtml = (v: string) =>
  v.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export const esc = escapeHtml;

/** Sends via SMTP_URL (e.g. smtps://user:pass@smtp.example.com). Without it, logs to the server console. */
export async function sendMail(to: string, subject: string, html: string) {
  try {
    if (!process.env.SMTP_URL) {
      console.log(`[mail:not-sent — set SMTP_URL] to=${to} subject="${subject}"\n${html.replace(/<[^>]+>/g, " ")}`);
      return false;
    }
    transport ??= nodemailer.createTransport(process.env.SMTP_URL);
    await transport.sendMail({ from: process.env.MAIL_FROM || "NextMerce <no-reply@localhost>", to, subject, html });
    return true;
  } catch (error) {
    console.error("Mail failed:", error);
    return false;
  }
}
