import { authClient } from "./auth-client";

export async function serverFetch(path, options = {}) {
  let token;
  try {
    const { data } = await authClient.token();
    token = data?.token;
  } catch {
    token = undefined;
  }

  let res;
  try {
    res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    });
  } catch {
    throw new Error("Cannot reach the server. Please try again.");
  }

  const text = await res.text().catch(() => "");
  let body = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }

  if (!res.ok) {
    if (res.status === 401 && token && typeof window !== "undefined") {
      window.location.assign("/login");
    }
    throw new Error(body?.message || `Request failed (${res.status})`);
  }
  return body;
}
