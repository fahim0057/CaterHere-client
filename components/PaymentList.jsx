"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { serverFetch } from "@/lib/api";
import { useConfirm } from "@/components/ConfirmProvider";

const PATHS = { customer: "/payments/mine", manager: "/payments/manager", admin: "/admin/payments" };

export default function PaymentList({ role }) {
  const confirm = useConfirm();
  const [payments, setPayments] = useState(null);
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    serverFetch(PATHS[role]).then(setPayments).catch((e) => setError(e.message));
  }, [role]);

  async function refund(id) {
    if (!(await confirm("Refund this payment?"))) return;
    try {
      const data = await serverFetch(`/admin/payments/${id}/refund`, { method: "POST" });
      toast.success(data.message);
      setPayments(await serverFetch(PATHS[role]));
      if (selected?._id === id) setSelected({ ...selected, status: "Refunded" });
    } catch (e) {
      toast.error(e.message);
    }
  }

  if (error) return <p className="text-error">{error}</p>;
  if (!payments) return <span className="loading loading-spinner loading-lg" />;

  const list = payments.filter((p) => !status || p.status === status);
  const details = selected && [
    ["Transaction ID", selected.transactionId],
    ["Customer", selected.customerName],
    ["Email", selected.customer_email],
    ["Caterer", selected.managerName],
    ["Amount", `${selected.amount.toLocaleString()} BDT`],
    ["Method", selected.paymentMethod],
    ["Status", selected.status],
    ["Stripe reference", selected.payment_intent],
    ["Paid on", selected.payment_date && new Date(selected.payment_date).toLocaleString()],
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Payments</h1>
      <select value={status} onChange={(e) => setStatus(e.target.value)} className="select">
        <option value="">All statuses</option>
        {["Paid", "Pending", "Failed", "Refunded"].map((s) => <option key={s}>{s}</option>)}
      </select>

      {selected && (
        <div className="rounded-box bg-base-200 p-4">
          {details.filter(([, value]) => value).map(([label, value]) => (
            <p key={label} className="break-all"><b>{label}:</b> {value}</p>
          ))}
          <button onClick={() => setSelected(null)} className="btn btn-sm mt-2">Close</button>
        </div>
      )}

      {!list.length ? (
        <p>No payments found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr><th>Customer</th>{role === "admin" && <th>Caterer</th>}<th>Amount</th><th>Method</th><th>Status</th><th>Date</th><th></th></tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p._id}>
                  <td>{p.customerName}</td>
                  {role === "admin" && <td>{p.managerName}</td>}
                  <td>{p.amount.toLocaleString()} BDT</td>
                  <td>{p.paymentMethod}</td>
                  <td>{p.status}</td>
                  <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button onClick={() => setSelected(p)} className="btn btn-sm">Details</button>
                    {role === "admin" && p.status === "Paid" && (
                      <button onClick={() => refund(p._id)} className="btn btn-sm btn-error ml-1">Refund</button>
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