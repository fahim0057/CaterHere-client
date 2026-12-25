"use client";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { serverFetch } from "@/lib/api";
import { startCheckout } from "@/lib/payment";
import { useConfirm } from "@/components/ConfirmProvider";
import Link from "next/link";

const ACTIONS = {
  pending: [["Accept", "confirmed"], ["Reject", "rejected"]],
  confirmed: [["Start preparation", "preparation"]],
  preparation: [["Start service", "in_progress"]],
  in_progress: [["Mark completed", "completed"]],
};

export default function BookingList({ role, statuses }) {
  const confirm = useConfirm();
  const [bookings, setBookings] = useState(null);
  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState(false);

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
    if (!(await confirm(question))) return;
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

  async function pay(bookingId) {
    setPaying(true);
    try {
      const { url } = await startCheckout(bookingId);
      window.location.assign(url);
    } catch (e) {
      toast.error(e.message);
      await load();
      setPaying(false);
    }
  }

  if (!bookings) return <span className="loading loading-spinner loading-lg" />;
  if (!bookings.length) return <p>No bookings yet.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="table">
        <thead>
          <tr>
            {role === "manager" && <th>Customer</th>}
            <th>Package</th>
            <th>Event</th>
            <th>Guests</th>
            <th>Total</th>
            <th>Status</th>
            <th>Payment</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {bookings.filter((b) => !statuses || statuses.includes(b.status)).map((b) => (
            <tr key={b._id}>
              {role === "manager" && (
                <td>
                  {b.customerName}
                  <br />
                  {b.phone}
                </td>
              )}
              <td>{b.packageName}</td>
              <td>
                {b.eventType}
                <br />
                {b.eventDate}
                <br />
                {b.location}
              </td>
              <td>{b.guests}</td>
              <td>{b.totalAmount.toLocaleString()} BDT</td>
              <td>
                <span className="badge badge-outline">{b.status.replace("_", " ")}</span>
              </td>
              <td>{b.paymentStatus}</td>
              <td className="space-x-1">
                {role === "manager" &&
                  ACTIONS[b.status]?.map(([label, status]) => (
                    <button
                      key={status}
                      disabled={busy}
                      className="btn btn-sm btn-primary"
                      onClick={() => update(`/bookings/${b._id}/status`, { status }, `${label}?`)}
                    >
                      {label}
                    </button>
                  ))}
                {role === "customer" && b.status === "pending" && (
                  <button
                    disabled={busy}
                    className="btn btn-sm btn-error"
                    onClick={() => update(`/bookings/${b._id}/cancel`, {}, "Cancel this booking?")}
                  >
                    Cancel
                  </button>
                )}
                {role === "customer" && b.status === "completed" && b.paymentStatus !== "Paid" && (
                  <button disabled={paying} className="btn btn-sm btn-primary" onClick={() => pay(b._id)}>
                    {paying ? <span className="loading loading-spinner loading-xs" /> : "Pay now"}
                  </button>
                )}
                <Link href={`/dashboard/${role}/bookings/${b._id}`} className="btn btn-sm btn-ghost">View</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}