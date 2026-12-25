"use client";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { serverFetch } from "@/lib/api";
import { startCheckout } from "@/lib/payment";
import ReviewForm from "@/components/ReviewForm";
import IssueBox from "@/components/IssueBox"
import { useConfirm } from "@/components/ConfirmProvider";
const STEPS = ["pending", "confirmed", "preparation", "in_progress", "completed"];

export default function BookingDetails({ role }) {
  const confirm = useConfirm();
  const { id } = useParams();
  const [b, setBooking] = useState(null);
  const [payments, setPayments] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [paying, setPaying] = useState(false);

  const load = useCallback(
    () =>
      Promise.all([
        serverFetch(`/bookings/${id}`),
        serverFetch(role === "customer" ? "/payments/mine" : `/${role === "admin" ? "admin" : "payments"}/${role === "admin" ? "payments" : "manager"}`),
      ])
        .then(([booking, list]) => {
          setPayments(list.filter((p) => p.bookingId === id));
          setBooking(booking);
        })
        .catch((e) => setError(e.message)),
    [id, role]
  );

  useEffect(() => {
    load();
  }, [load]);

  async function cancel() {
    if (!(await confirm("Cancel this booking?"))) return;
    setBusy(true);
    try {
      await serverFetch(`/bookings/${id}/cancel`, { method: "PATCH" });
      toast.success("Booking cancelled");
      await load();
    } catch (e) {
      toast.error(e.message);
    }
    setBusy(false);
  }

  async function pay() {
    setPaying(true);
    try {
      const { url } = await startCheckout(id);
      window.location.assign(url);
    } catch (e) {
      toast.error(e.message);
      setPaying(false);
    }
  }

  if (error) return <p className="text-error">{error}</p>;
  if (!b) return <span className="loading loading-spinner loading-lg" />;
  const current = STEPS.indexOf(b.status);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{b.packageName}</h1>

      {current >= 0 ? (
        <ul className="steps steps-vertical lg:steps-horizontal w-full">
          {STEPS.map((step, i) => (
            <li key={step} className={`step ${i <= current ? "step-primary" : ""}`}>
              {step.replace("_", " ")}
            </li>
          ))}
        </ul>
      ) : (
        <div className="alert">This booking was {b.status}.</div>
      )}

      <div className="rounded-box bg-base-200 p-4">
        <p>Event: {b.eventType}, {b.eventDate}</p>
        <p>Location: {b.location}</p>
        <p>Guests: {b.guests}</p>
        <p>Contact: {b.customerName}, {b.phone}</p>
        <p>Instructions: {b.instructions || "None"}</p>
        <p>Price per person: {b.pricePerPerson} BDT</p>
        <p className="font-bold">Total: {b.totalAmount.toLocaleString()} BDT</p>
        <p>Payment: {b.paymentStatus}</p>
        {payments.map((p) => (
          <p key={p._id} className="break-all text-sm">
            {p.transactionId} ({p.status})
          </p>
        ))}
      </div>

      <h2 className="text-xl font-bold">Included menu</h2>
      <ul className="list-disc pl-5">
        {b.menuItems.map((m) => (
          <li key={m.id}>{m.name} ({m.category}): {m.description}</li>
        ))}
      </ul>

      {role === "customer" && b.status === "pending" && (
        <button disabled={busy} onClick={cancel} className="btn btn-error">Cancel booking</button>
      )}
      {role === "customer" && b.status === "completed" && b.paymentStatus !== "Paid" && (
        <button disabled={paying} onClick={pay} className="btn btn-primary">
          {paying ? <span className="loading loading-spinner" /> : "Pay now"}
        </button>
      )}
      {role === "customer" && b.status === "completed" && b.paymentStatus === "Paid" && (
  <ReviewForm bookingId={id} />
)}
      <IssueBox booking={b} role={role} onChange={load} />
    </div>
  );
}