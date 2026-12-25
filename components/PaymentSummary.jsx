"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { serverFetch } from "@/lib/api";

export default function PaymentSummary({ role }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    serverFetch("/stats")
      .then(setStats)
      .catch((e) => setError(e.message));
  }, [attempt]);

  if (error) return (
    <div role="alert" className="alert alert-error mb-6">
      <span>{error}</span>
      <button
        onClick={() => {
          setError("");
          setAttempt((a) => a + 1);
        }}
        className="btn btn-sm"
      >
        Retry
      </button>
    </div>
  );
  if (!stats) return <span className="loading loading-spinner" />;

  const revenue = stats.cards.find(([label]) => label === "Revenue received (BDT)")?.[1] || 0;
  const pending = stats.awaiting.reduce((sum, b) => sum + b.totalAmount, 0);
  const cards = [
    ["Revenue received (BDT)", revenue],
    ["Pending payments (BDT)", pending],
    ["Awaiting payment", stats.awaiting.length],
  ];

  return (
    <div className="mb-6 space-y-3">
      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label} className="rounded-box bg-base-200 p-4">
            <p className="text-sm">{label}</p>
            <p className="text-2xl font-bold text-primary">{value.toLocaleString()}</p>
          </div>
        ))}
      </div>
      <h2 className="text-xl font-bold">Completed, awaiting payment</h2>
      {!stats.awaiting.length && <p>None.</p>}
      {stats.awaiting.map((b) => (
        <Link key={b._id} href={`/dashboard/${role}/bookings/${b._id}`} className="block rounded-box bg-base-200 p-3">
          {b.customerName}, {b.packageName}: {b.totalAmount.toLocaleString()} BDT
        </Link>
      ))}
    </div>
  );
}
