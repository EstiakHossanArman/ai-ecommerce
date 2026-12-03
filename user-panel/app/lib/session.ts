import { createHmac, timingSafeEqual } from "node:crypto";

export type SessionRole = "customer" | "admin";
export type Session = {
  id: number;
  email: string;
  name: string;
  role: SessionRole;
  exp: number;
};

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function getSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters.");
  }
  return secret;
}

export function isSessionSecretConfigured() {
  return Boolean(
    process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 32,
  );
}

export function createSessionToken(
  user: Omit<Session, "exp" | "role">,
  role: SessionRole,
) {
  const payload = Buffer.from(
    JSON.stringify({
      ...user,
      role,
      exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    }),
  ).toString("base64url");
  const signature = createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

export function readSession(
  request: Request,
  role: SessionRole,
): Session | null {
  const cookieName =
    role === "admin" ? "shopmart_admin_session" : "nextmerce_customer_session";
  const cookie = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${cookieName}=`));
  const token = cookie?.slice(cookieName.length + 1);
  if (!token) return null;

  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return null;

  try {
    const expected = createHmac("sha256", getSecret()).update(payload).digest();
    const actual = Buffer.from(signature, "base64url");
    if (
      actual.length !== expected.length ||
      !timingSafeEqual(actual, expected)
    ) {
      return null;
    }

    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as Session;
    if (
      !Number.isInteger(session.id) ||
      typeof session.email !== "string" ||
      typeof session.name !== "string" ||
      session.role !== role ||
      !Number.isInteger(session.exp) ||
      session.exp <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function setSessionCookie(
  response: Response,
  token: string,
  role: SessionRole,
) {
  const cookieName =
    role === "admin" ? "shopmart_admin_session" : "nextmerce_customer_session";
  const maxAge = role === "admin" ? 60 * 60 * 8 : SESSION_TTL_SECONDS;
  const cookie = [
    `${cookieName}=${token}`,
    "HttpOnly",
    "Path=/",
    "SameSite=Lax",
    `Max-Age=${maxAge}`,
    ...(process.env.NODE_ENV === "production" ? ["Secure"] : []),
  ].join("; ");
  response.headers.append("Set-Cookie", cookie);
}

export function clearSessionCookie(response: Response, role: SessionRole) {
  const cookieName =
    role === "admin" ? "shopmart_admin_session" : "nextmerce_customer_session";
  response.headers.append(
    "Set-Cookie",
    `${cookieName}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${
      process.env.NODE_ENV === "production" ? "; Secure" : ""
    }`,
  );
}
