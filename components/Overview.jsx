"use client";
import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { serverFetch } from "@/lib/api";
import Notifications from "@/components/Notifications"
function Chart({ title, data, x, y }) {
  return (
    <div className="rounded-box bg-base-200 p-4">
      <h2 className="mb-2 font-bold">{title}</h2>
      {!data.length ? <p>No data yet.</p> : (
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data}>
            <XAxis dataKey={x} tick={{ fontSize: 12 }} />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey={y} fill="#886266" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default function Overview({ role }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    serverFetch("/stats").then(setStats).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-error">{error}</p>;
  if (!stats) return <span className="loading loading-spinner loading-lg" />;

  const list = role === "customer" ? stats.recent : stats.awaiting;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Overview</h1>
      <Notifications />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.cards.map(([label, value]) => (
          <div key={label} className="rounded-box bg-base-200 p-4">
            <p className="text-sm">{label}</p>
            <p className="text-2xl font-bold text-primary">{value.toLocaleString()}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Chart title="Booking status" data={stats.statuses} x="name" y="count" />
        {role !== "customer" && (
          <>
            <Chart title="Monthly revenue (BDT)" data={stats.monthly} x="_id" y="revenue" />
            <Chart title="Most popular packages" data={stats.popular} x="name" y="count" />
          </>
        )}
        {role === "admin" && <Chart title="Bookings per manager" data={stats.byManager} x="name" y="count" />}
      </div>

      <h2 className="text-xl font-bold">{role === "customer" ? "Recent bookings" : "Completed, awaiting payment"}</h2>
      {!list.length && <p>Nothing to show.</p>}
      {list.map((b) => (
        <p key={b._id} className="rounded-box bg-base-200 p-3">
          {b.packageName}, {b.customerName}, {b.eventDate}: {b.totalAmount.toLocaleString()} BDT ({b.status.replace("_", " ")})
        </p>
      ))}
    </div>
  );
}