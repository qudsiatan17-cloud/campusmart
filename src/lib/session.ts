import "server-only";
import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

export const SESSION_COOKIE = "campusmart_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export type SessionRole = "buyer" | "vendor" | "admin";

export type SessionPayload = {
  sub: string;
  role: SessionRole;
  exp: number;
};

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters");
  }

  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
}

export function createSessionToken(
  userId: string,
  role: SessionRole
): string {
  const payload: SessionPayload = {
    sub: userId,
    role,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
  };

  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");

  return encoded + "." + sign(encoded);
}

export function verifySessionToken(
  token: string | undefined
): SessionPayload | null {
  if (!token) return null;

  const separator = token.indexOf(".");

  if (separator <= 0 || separator === token.length - 1) {
    return null;
  }

  const encoded = token.slice(0, separator);
  const signature = token.slice(separator + 1);

  try {
    const expected = sign(encoded);
    const actualBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);

    if (
      actualBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(actualBuffer, expectedBuffer)
    ) {
      return null;
    }

    const parsed: unknown = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    );

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("sub" in parsed) ||
      !("role" in parsed) ||
      !("exp" in parsed) ||
      typeof parsed.sub !== "string" ||
      typeof parsed.exp !== "number" ||
      (parsed.role !== "buyer" &&
        parsed.role !== "vendor" &&
        parsed.role !== "admin")
    ) {
      return null;
    }

    const payload = parsed as SessionPayload;

    if (payload.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function isSafeRedirect(value: string | null | undefined): boolean {
  if (!value || !value.startsWith("/")) return false;
  if (value.startsWith("//")) return false;
  if (value.includes("\\") || value.includes("://")) return false;

  // Reject control characters and spaces; hyphens are valid in paths.
  if ([...value].some((c) => c.charCodeAt(0) <= 32 || c.charCodeAt(0) === 127)) return false;

  try {
    const target = new URL(value, "https://campusmart.invalid");

    return (
      target.origin === "https://campusmart.invalid" &&
      target.pathname.startsWith("/") &&
      !target.username &&
      !target.password
    );
  } catch {
    return false;
  }
}

