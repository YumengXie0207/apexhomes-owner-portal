"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, encodeSession, homeFor } from "@/lib/auth";
import { getUserByEmail, setOwnPassword as store_setOwnPassword } from "@/lib/store";
import { getSessionUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";

/**
 * Sign in against the three demo accounts in `lib/mock-data.ts`.
 * Returns an error string instead of throwing so the form can show it inline.
 */
export async function signIn(
  email: string,
  password: string,
): Promise<{ error?: string; redirectTo?: string; mustSetPassword?: boolean }> {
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

  // A temporary password gets you exactly one place: the screen that replaces
  // it. Enforced again in the portal layout, so a hand-typed URL cannot skip it.
  if (user.mustChangePassword) {
    return { redirectTo: "/set-password", mustSetPassword: true };
  }

  return { redirectTo: homeFor(user.role) };
}

/** Clears the temporary password from the welcome email. */
export async function setOwnPassword(
  password: string,
): Promise<{ error?: string }> {
  const user = getSessionUser();
  if (!user) return { error: "Your session has expired. Sign in again." };

  const result = store_setOwnPassword(user.id, password);
  if (result.error) return result;

  revalidatePath("/", "layout");
  return {};
}

export async function signOut() {
  cookies().delete(SESSION_COOKIE);
  redirect("/login");
}
