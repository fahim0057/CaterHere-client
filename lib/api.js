import { authClient } from "./auth-client";

export async function serverFetch(path, options = {}) {
  const { data } = await authClient.token();
  const res = await fetch(`${process.env.NEXT_PUBLIC_SERVER_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(data?.token && { Authorization: `Bearer ${data.token}` }),
      ...options.headers,
    },
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.message || "Request failed");
  return body;
}