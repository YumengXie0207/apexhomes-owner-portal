"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, encodeSession, homeFor } from "@/lib/auth";
import { getUserByEmail } from "@/lib/store";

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

export async function signOut() {
  cookies().delete(SESSION_COOKIE);
  redirect("/login");
}
