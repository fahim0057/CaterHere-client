"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { serverFetch } from "@/lib/api";
import { useConfirm } from "@/components/ConfirmProvider";

const empty = { search: "", managerId: "", eventDate: "", status: "", paymentStatus: "" ,issue: ""};
const STATUSES = ["pending", "confirmed", "preparation", "in_progress", "completed", "rejected", "cancelled"];

export default function AdminBookings() {
  const confirm = useConfirm();
  const [filters, setFilters] = useState(empty);
  const [bookings, setBookings] = useState(null);
  const [managers, setManagers] = useState([]);

  const load = useCallback(
    () =>
      serverFetch(`/admin/bookings?${new URLSearchParams(filters)}`)
        .then(setBookings)
        .catch((e) => toast.error(e.message)),
    [filters]
  );

  useEffect(() => {
    serverFetch("/admin/managers").then(setManagers).catch((e) => toast.error(e.message));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      serverFetch(`/admin/bookings?${new URLSearchParams(filters)}`, { signal: controller.signal })
        .then((data) => { if (!controller.signal.aborted) setBookings(data); })
        .catch((e) => { if (!controller.signal.aborted) toast.error(e.message); });
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [filters]);

  async function cancel(id) {
    if (!(await confirm("Cancel this booking?"))) return;
    try {
      await serverFetch(`/admin/bookings/${id}/cancel`, { method: "PATCH" });
      toast.success("Booking cancelled");
      await load();
    } catch (e) {
      toast.error(e.message);
    }
  }

  const field = (key) => ({
    value: filters[key],
    onChange: (e) => setFilters({ ...filters, [key]: e.target.value }),
  });

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">All bookings</h1>
      <div className="flex flex-wrap gap-2">
        <input {...field("search")} placeholder="Customer name" className="input" />
        <input {...field("eventDate")} type="date" className="input" />
        <select {...field("managerId")} className="select">
          <option value="">All managers</option>
          {managers.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
        </select>
        <select {...field("status")} className="select">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select {...field("paymentStatus")} className="select">
          <option value="">All payments</option>
          <option>Pending</option>
          <option>Paid</option>
        </select>
        <select {...field("issue")} className="select"><option value="">All bookings</option><option value="open">Reported issues</option></select>
        <button onClick={() => setFilters(empty)} className="btn">Clear</button>
      </div>

      {!bookings ? (
        <span className="loading loading-spinner loading-lg" />
      ) : !bookings.length ? (
        <p>No bookings found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr><th>Customer</th><th>Manager</th><th>Package</th><th>Date</th><th>Total</th><th>Status</th><th>Payment</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td>{b.customerName}</td>
                  <td>{b.managerName}</td>
                  <td>{b.packageName}</td>
                  <td>{b.eventDate}</td>
                  <td>{b.totalAmount.toLocaleString()} BDT</td>
                  <td>{b.status.replace("_", " ")} {b.issue?.status === "open" && <span className="badge badge-error">Issue</span>}</td>
                  <td>{b.status === "completed" && b.paymentStatus !== "Paid" ? "Awaiting Payment" : b.paymentStatus}</td>
                  <td className="space-x-1">
                    <Link href={`/dashboard/admin/bookings/${b._id}`} className="btn btn-sm">View</Link>
                    {["pending", "confirmed", "preparation", "in_progress"].includes(b.status) && (
                      <button onClick={() => cancel(b._id)} className="btn btn-sm btn-error">Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
