"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, encodeSession, homeFor } from "@/lib/auth";
import { getUserByEmail, usePortalSetupToken } from "@/lib/store";
import { revalidatePath } from "next/cache";

/**
 * Sign in against the three demo accounts in `lib/mock-data.ts`.
 * Returns an error string instead of throwing so the form can show it inline.
 */
export async function signIn(
  email: string,
  password: string,
): Promise<{ error?: string; redirectTo?: string }> {
  const user = getUserByEmail(email);
  if (!user || user.password !== password) {
    return { error: "Those credentials don't match. Try a demo account below." };
  }

  cookies().set(SESSION_COOKIE, encodeSession({ id: user.id, role: user.role }), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return { redirectTo: homeFor(user.role) };
}

/**
 * Sets a password from the welcome email's single-use link, and signs them in.
 *
 * No session is needed to get here — the token is the credential. Signing them
 * in straight afterwards saves a client who has just chosen a password from
 * immediately being asked to type it.
 */
export async function setPasswordWithToken(
  token: string,
  password: string,
): Promise<{ error?: string }> {
  const result = usePortalSetupToken(token, password);
  if (result.error || !result.userId) return { error: result.error };

  cookies().set(
    SESSION_COOKIE,
    encodeSession({ id: result.userId, role: "CUSTOMER" }),
    { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 },
  );

  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  return {};
}

export async function signOut() {
  cookies().delete(SESSION_COOKIE);
  redirect("/login");
}
