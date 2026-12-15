import nodemailer from "nodemailer";

let transport = null;
export const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export async function sendMail(to, subject, html) {
  try {
    if (!process.env.SMTP_URL) {
      console.log(`[mail:not-sent — set SMTP_URL] to=${to} subject="${subject}"`);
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
