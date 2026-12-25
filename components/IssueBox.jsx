"use client";
import toast from "react-hot-toast";
import { serverFetch } from "@/lib/api";
import { useConfirm } from "@/components/ConfirmProvider";

export default function IssueBox({ booking, role, onChange }) {
  const confirm = useConfirm();
  const open = booking.issue?.status === "open";

  async function send(action, body) {
    try {
      const data = await serverFetch(`/bookings/${booking._id}/${action}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      toast.success(data.message);
      await onChange();
    } catch (e) {
      toast.error(e.message);
    }
  }

  return (
    <div className="max-w-md space-y-2">
      {booking.issue && (
        <div className="alert">
          Issue ({booking.issue.status}) from {booking.issue.reportedBy}: {booking.issue.reason}
        </div>
      )}
      {role === "admin" && open && (
        <button
          onClick={async () => { if (await confirm("Mark as resolved?")) await send("resolve", {}); }}
          className="btn"
        >
          Mark resolved
        </button>
      )}
      {role !== "admin" && !open && (
        <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); send("report", { reason: new FormData(e.target).get("reason") }); }}>
          <textarea name="reason" required minLength={10} maxLength={500} placeholder="Describe a problem with this booking" className="textarea w-full" />
          <button className="btn btn-outline btn-sm">Report issue</button>
        </form>
      )}
    </div>
  );
}