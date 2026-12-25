"use client";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { serverFetch } from "@/lib/api";

export default function AdminUsers({ role }) {
  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState("");
  const [details, setDetails] = useState(null);

  const load = useCallback(
    () =>
      serverFetch(`/admin/users?${new URLSearchParams({ role, search })}`)
        .then(setUsers)
        .catch((e) => {
          toast.error(e.message);
          setUsers([]);
        }),
    [role, search]
  );

  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  async function change(id, body, question) {
    if (!window.confirm(question)) return;
    try {
      const data = await serverFetch(`/admin/users/${id}/${body.role ? "role" : "status"}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      });
      toast.success(data.message);
      await load();
    } catch (e) {
      toast.error(e.message);
    }
  }

  const view = (id) =>
    serverFetch(`/admin/users/${id}`).then(setDetails).catch((e) => toast.error(e.message));

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold capitalize">{role}s</h1>
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email" className="input" />

      {details && (
        <div className="rounded-box bg-base-200 p-4">
          <p className="font-bold">{details.user.name}</p>
          <p>{details.user.email}, {details.user.phone || "no phone"}</p>
          {role === "manager" && (
        <div className="my-2">
            {details.user.businessImage && <img src={details.user.businessImage} alt="" className="h-24 rounded-box object-cover" />}
            <p><b>Business:</b> {details.user.businessName || "Not provided"}</p>
            <p>{details.user.businessDescription}</p>
         <p>{details.user.address}</p>
            </div>
            )}
          <p>Bookings: {details.bookings.length}</p>
          <ul className="list-disc pl-5">
            {details.bookings.map((b) => (
              <li key={b._id}>{b.packageName}, {b.eventDate}, {b.status}</li>
            ))}
          </ul>
          <button onClick={() => setDetails(null)} className="btn btn-sm mt-2">Close</button>
        </div>
      )}

      {!users ? (
        <span className="loading loading-spinner loading-lg" />
      ) : !users.length ? (
        <p>No users found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.status || "active"}</td>
                  <td className="space-x-1">
                    <button onClick={() => view(u._id)} className="btn btn-sm">View</button>
                    {role === "customer" ? (
                      ["manager", "admin"].map((r) => (
                        <button key={r} className="btn btn-sm btn-outline"
                          onClick={() => change(u._id, { role: r }, `Make ${u.name} ${r}?`)}>
                          Make {r}
                        </button>
                      ))
                    ) : (
                      <button className="btn btn-sm btn-outline"
                        onClick={() => {
                          const status = u.status === "inactive" ? "active" : "inactive";
                          change(u._id, { status }, `Set ${u.name} ${status}?`);
                        }}>
                        {u.status === "inactive" ? "Activate" : "Deactivate"}
                      </button>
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