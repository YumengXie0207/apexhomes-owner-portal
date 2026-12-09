import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getProjectForCustomer, getUserById } from "./store";
import type { Role } from "./types";

/**
 * Mock session handling.
 *
 * The prototype has no identity provider: signing in writes a cookie holding
 * the demo user's id and role, and that cookie is the whole session. It is not
 * signed or encrypted and is trivial to forge — fine for a demo with fictional
 * data, and not something to carry into anything real.
 */

export const SESSION_COOKIE = "apex_demo_session";

export interface SessionPayload {
  id: string;
  role: Role;
}

export function encodeSession(payload: SessionPayload): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

/** Shared with the middleware, so it must not touch Node-only APIs. */
export function decodeSession(value: string | undefined): SessionPayload | null {
  if (!value) return null;
  try {
    const json = JSON.parse(
      Buffer.from(value, "base64url").toString("utf8"),
    ) as SessionPayload;
    return json?.id && json?.role ? json : null;
  } catch {
    return null;
  }
}

/** The signed-in demo user, or null. Server components and actions only. */
export function getSessionUser() {
  const payload = decodeSession(cookies().get(SESSION_COOKIE)?.value);
  if (!payload) return null;
  return getUserById(payload.id) ?? null;
}

/**
 * The signed-in customer's project. Portal pages only.
 *
 * Every scoped read needs a project id, and the portal has exactly one way to
 * work out which: the customer who is signed in. Doing it here means no page
 * can quietly read a different project's data.
 */
export function requirePortalProject() {
  const user = getSessionUser();
  if (!user) redirect("/login");
  const project = getProjectForCustomer(user.id);
  // A customer with no project has nothing to show and no safe default.
  if (!project) redirect("/login");
  return project;
}

/** Where a role lands after signing in. */
export function homeFor(role: Role): string {
  return role === "CUSTOMER" ? "/dashboard" : "/admin";
}
