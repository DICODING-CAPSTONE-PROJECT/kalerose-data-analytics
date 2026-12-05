export const SESSION_EXPIRED = "kalerose-session-expired";

export async function fetchPrivateData(path: string, options?: RequestInit) {
  const response = await fetch(path, { ...options, cache: "no-store", credentials: "same-origin" });
  if (response.status === 401) window.dispatchEvent(new Event(SESSION_EXPIRED));
  return response;
}

export function sessionRequest(
  action: "login" | "logout",
  credentials?: { email: string; password: string },
  signal?: AbortSignal
) {
  return fetch("/__kalerose/" + action, {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: credentials ? { "Content-Type": "application/json" } : undefined,
    body: credentials ? JSON.stringify(credentials) : undefined,
    signal,
  });
}
