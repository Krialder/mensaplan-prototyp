import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

const SESSION_COOKIE_NAME = "mensa_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

export type Role = "personal" | "admin" | "user";

function getEnv(name: "SESSION_SECRET" | "PERSONAL_ACCESS_PASSWORD") {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} ist nicht gesetzt.`);
  }
  return value;
}

function createSignature(payload: string) {
  return createHmac("sha256", getEnv("SESSION_SECRET")).update(payload).digest("base64url");
}

function encodeSession(role: Role) {
  const payload = JSON.stringify({ role });
  const encodedPayload = Buffer.from(payload).toString("base64url");
  const signature = createSignature(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

function decodeSession(sessionValue: string): Role | null {
  const [encodedPayload, signature] = sessionValue.split(".");
  if (!encodedPayload || !signature) {
    return null;
  }

  const expectedSignature = createSignature(encodedPayload);
  if (
    expectedSignature.length !== signature.length ||
    !timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
    if (parsed.role === "personal" || parsed.role === "admin" || parsed.role === "user") {
      return parsed.role;
    }
  } catch {
    return null;
  }

  return null;
}

async function shouldUseSecureCookie() {
  if (process.env.NODE_ENV === "production") {
    return true;
  }

  const forwardedProto = (await headers()).get("x-forwarded-proto");
  return forwardedProto?.split(",").some((proto) => proto.trim() === "https") ?? false;
}

export async function createPersonalSession() {
  const cookieStore = await cookies();
  const secure = await shouldUseSecureCookie();

  cookieStore.set(SESSION_COOKIE_NAME, encodeSession("personal"), {
    httpOnly: true,
    sameSite: "lax",
    secure,
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function requireRole(requiredRole: Role) {
  const cookieStore = await cookies();
  const role = decodeSession(cookieStore.get(SESSION_COOKIE_NAME)?.value ?? "");

  if (!role || role !== requiredRole) {
    redirect("/login");
  }

  return { role };
}

export function isValidPersonalPassword(password: string) {
  return password === getEnv("PERSONAL_ACCESS_PASSWORD");
}
