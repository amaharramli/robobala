"use client";

export const TOKEN_KEY = "robobala-admin-token";

export class AuthError extends Error {}

export function getToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* private mode — session just won't survive refresh */
  }
}

/** Calls the server-side admin route. Throws AuthError when the session has expired. */
export async function adminCall<T = unknown>(action: string, payload: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch("/api/admin", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken() ?? ""}` },
    body: JSON.stringify({ action, ...payload }),
  });
  const json = (await res.json().catch(() => ({}))) as { ok?: boolean; data?: T; error?: string };
  if (res.status === 401) throw new AuthError(json.error || "Sessiyanın vaxtı bitib.");
  if (!res.ok || !json.ok) throw new Error(json.error || "Əməliyyat alınmadı.");
  return json.data as T;
}
