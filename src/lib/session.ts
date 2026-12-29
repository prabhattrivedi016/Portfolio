import "server-only";
import { jwtVerify, SignJWT } from "jose";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { SessionUser } from "@/types/auth";

const COOKIE = "session";
const MAX_AGE = 60 * 60 * 8; // 8 hours

function getKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is missing in .env.local");
  return new TextEncoder().encode(secret);
}

/** Creates the access token and stores it in the session cookie. */
export async function createSession(user: SessionUser) {
  const expiresAt = Math.floor(Date.now() / 1000) + MAX_AGE;
  const accessToken = await new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(expiresAt)
    .sign(getKey());

  (await cookies()).set(COOKIE, accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: MAX_AGE,
    path: "/",
  });

  return { accessToken, expiresOn: new Date(expiresAt * 1000) };
}

/**
 * Returns the userId, username, sessionId and expiry time (seconds since 1970) from the
 * access token, or null if it is missing, invalid or expired. Reads the Authorization header, then the cookie.
 */
export async function getSession() {
  const authorization = (await headers()).get("authorization");
  const token =
    authorization?.match(/^Bearer (.+)$/i)?.[1] ??
    (await cookies()).get(COOKIE)?.value;
  if (!token) return null;

  const key = getKey();
  try {
    const { payload } = await jwtVerify<SessionUser & { exp: number }>(token, key, {
      algorithms: ["HS256"],
    });
    const { userId, username, sessionId, exp: expiresAt } = payload;
    if (!sessionId) return null; // token from before sessionId was added
    return { userId, username, sessionId, expiresAt };
  } catch {
    return null;
  }
}

/** Logs the user out in this browser. */
export async function deleteSession() {
  (await cookies()).delete(COOKIE);
}

/** For pages: returns the logged-in user, or redirects to the login page. */
export async function requireSession() {
  const user = await getSession();
  if (!user) redirect("/login");
  return user;
}
