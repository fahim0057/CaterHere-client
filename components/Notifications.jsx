"use client";
import { useEffect, useState } from "react";
import { serverFetch } from "@/lib/api";

export default function Notifications() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    serverFetch("/notifications").then(setItems).catch(() => {});
  }, []);

  async function markRead() {
    await serverFetch("/notifications/read", { method: "PATCH" });
    setItems(items.map((n) => ({ ...n, read: true })));
  }

  if (!items.length) return null;

  return (
    <div className="rounded-box bg-base-200 p-4">
      <div className="mb-2 flex justify-between">
        <h2 className="font-bold">Notifications ({items.filter((n) => !n.read).length} new)</h2>
        <button onClick={markRead} className="btn btn-xs">Mark all read</button>
      </div>
      {items.map((n) => (
        <p key={n._id} className={n.read ? "opacity-70" : "font-semibold"}>{n.message}</p>
      ))}
    </div>
  );
}