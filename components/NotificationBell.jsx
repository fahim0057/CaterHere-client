"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { serverFetch } from "@/lib/api";

export default function NotificationBell() {
  const { data: session } = authClient.useSession();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(
    () =>
      serverFetch("/notifications")
        .then(setItems)
        .catch(() => {}) // keep previous items on transient failure
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    if (!session) return;
    load();
    const timer = setInterval(load, 20000);
    return () => clearInterval(timer);
  }, [session, load]);

  const unread = items.filter((n) => !n.read).length;

  async function markRead() {
    try {
      await serverFetch("/notifications/read", { method: "PATCH" });
      setItems((list) => list.map((n) => ({ ...n, read: true })));
    } catch {}
  }

  if (!session) return null;

  return (
    <div className="dropdown dropdown-end">
      <button tabIndex={0} className="btn btn-ghost btn-circle indicator" aria-label="Notifications">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unread > 0 && <span className="badge badge-primary badge-xs indicator-item">{unread}</span>}
      </button>
      <div tabIndex={0} className="dropdown-content menu bg-base-100 rounded-box z-20 w-80 p-3 shadow">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-bold">Notifications</h3>
          {unread > 0 && <button onClick={markRead} className="btn btn-xs">Mark all read</button>}
        </div>
        {loading ? (
          <span className="loading loading-spinner loading-sm" />
        ) : !items.length ? (
          <p className="text-sm opacity-70">No notifications yet.</p>
        ) : (
          <ul className="max-h-72 overflow-y-auto space-y-1">
            {items.map((n) => (
              <li key={n._id} className={`rounded p-2 text-sm ${n.read ? "opacity-70" : "bg-base-200 font-semibold"}`}>
                {n.message}
              </li>
            ))}
          </ul>
        )}
        <Link href={`/dashboard/${session.user.role || "customer"}`} className="btn btn-ghost btn-xs mt-2">
          Go to dashboard
        </Link>
      </div>
    </div>
  );
}
