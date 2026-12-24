"use client";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { serverFetch } from "@/lib/api";

const ACTIONS = {
  pending: [["Accept", "confirmed"], ["Reject", "rejected"]],
  confirmed: [["Start preparation", "preparation"]],
  preparation: [["Start service", "in_progress"]],
  in_progress: [["Mark completed", "completed"]],
};

export default function BookingList({ role }) {
  const [bookings, setBookings] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(
    () =>
      serverFetch(role === "manager" ? "/bookings/manager" : "/bookings/mine")
        .then(setBookings)
        .catch((e) => {
          toast.error(e.message);
          setBookings([]);
        }),
    [role]
  );

  useEffect(() => {
    load();
  }, [load]);

  async function update(path, body, question) {
    if (!window.confirm(question)) return;
    setBusy(true);
    try {
      const data = await serverFetch(path, { method: "PATCH", body: JSON.stringify(body) });
      toast.success(data.message);
      await load();
    } catch (e) {
      toast.error(e.message);
    }
    setBusy(false);
  }

  if (!bookings) return <span className="loading loading-spinner loading-lg" />;
  if (!bookings.length) return <p>No bookings yet.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="table">
        <thead>
          <tr>
            {role === "manager" && <th>Customer</th>}
            <th>Package</th><th>Event</th><th>Guests</th><th>Total</th>
            <th>Status</th><th>Payment</th><th>Action</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b._id}>
              {role === "manager" && <td>{b.customerName}<br />{b.phone}</td>}
              <td>{b.packageName}</td>
              <td>{b.eventType}<br />{b.eventDate}<br />{b.location}</td>
              <td>{b.guests}</td>
              <td>{b.totalAmount.toLocaleString()} BDT</td>
              <td><span className="badge badge-outline">{b.status.replace("_", " ")}</span></td>
              <td>{b.paymentStatus}</td>
              <td className="space-x-1">
                {role === "manager" &&
                  ACTIONS[b.status]?.map(([label, status]) => (
                    <button key={status} disabled={busy} className="btn btn-sm btn-primary"
                      onClick={() => update(`/bookings/${b._id}/status`, { status }, `${label}?`)}>
                      {label}
                    </button>
                  ))}
                {role === "customer" && b.status === "pending" && (
                  <button disabled={busy} className="btn btn-sm btn-error"
                    onClick={() => update(`/bookings/${b._id}/cancel`, {}, "Cancel this booking?")}>
                    Cancel
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}