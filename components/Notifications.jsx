"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { serverFetch } from "@/lib/api";

export default function Notifications() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);

  useEffect(() => {
    serverFetch("/notifications")
      .then(setItems)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function markRead() {
    setMarking(true);
    try {
      await serverFetch("/notifications/read", { method: "PATCH" });
      setItems((list) => list.map((n) => ({ ...n, read: true })));
    } catch (e) {
      toast.error(e.message);
    } finally {
      setMarking(false);
    }
  }

  if (loading) return <span className="loading loading-spinner" />;
  if (!items.length) return null;

  return (
    <div className="rounded-box bg-base-200 p-4">
      <div className="mb-2 flex justify-between">
        <h2 className="font-bold">Notifications ({items.filter((n) => !n.read).length} new)</h2>
        <button onClick={markRead} disabled={marking} className="btn btn-xs">
          {marking && <span className="loading loading-spinner loading-xs" />}
          Mark all read
        </button>
      </div>
      {items.map((n) => (
        <p key={n._id} className={n.read ? "opacity-70" : "font-semibold"}>{n.message}</p>
      ))}
    </div>
  );
}
