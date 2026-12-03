import crypto from "node:crypto";

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters.");
  }
  return secret;
}

export function isSessionConfigured() {
  return Boolean(
    process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32,
  );
}

export function createAdminSession(user) {
  const payload = Buffer.from(
    JSON.stringify({
      id: Number(user.id),
      name: user.name,
      email: user.email,
      role: "admin",
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 8,
    }),
  ).toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

export function verifyPassword(password, stored) {
  const [salt, expectedHex] = String(stored || "").split(":");
  if (!salt || !/^[a-f0-9]{128}$/i.test(expectedHex || "")) return false;
  const expected = Buffer.from(expectedHex, "hex");
  const actual = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(actual, expected);
}
