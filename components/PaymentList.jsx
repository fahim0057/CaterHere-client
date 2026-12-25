"use client";
import { useEffect, useState } from "react";
import { serverFetch } from "@/lib/api";

export default function PaymentList({ role }) {
  const [payments, setPayments] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    serverFetch(role === "customer" ? "/payments/mine" : `/${role === "admin" ? "admin" : "payments"}/${role === "admin" ? "payments" : "manager"}`)
      .then(setPayments)
      .catch((e) => setError(e.message));
  }, [role]);

  if (error) return <p className="text-error">{error}</p>;
  if (!payments) return <span className="loading loading-spinner loading-lg" />;
  if (!payments.length) return <p>No payments yet.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="table">
        <thead>
          <tr><th>Transaction ID</th><th>Customer</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr>
        </thead>
        <tbody>
          {payments.map((p) => (
            <tr key={p._id}>
              <td>{p.transactionId}</td>
              <td>{p.customerName}</td>
              <td>{p.amount.toLocaleString()} BDT</td>
              <td>{p.paymentMethod}</td>
              <td>{p.status}</td>
              <td>{new Date(p.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}