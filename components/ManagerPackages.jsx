"use client";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import PackageForm from "@/components/PackageForm";
import { serverFetch } from "@/lib/api";
import { useConfirm } from "@/components/ConfirmProvider";

export default function ManagerPackages() {
  const confirm = useConfirm();
  const [packages, setPackages] = useState(null);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null); // null, "new" or a package

  const load = useCallback(
    () =>
      Promise.all([serverFetch("/packages/mine"), serverFetch("/categories")])
        .then(([list, cats]) => {
          setPackages(list);
          setCategories(cats);
        })
        .catch((e) => {
          toast.error(e.message);
          setPackages([]);
        }),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  async function remove(id) {
    if (!(await confirm("Delete this package?"))) return;
    try {
      await serverFetch(`/packages/${id}`, { method: "DELETE" });
      toast.success("Package deleted");
      await load();
    } catch (e) {
      toast.error(e.message);
    }
  }

  if (!packages) return <span className="loading loading-spinner loading-lg" />;

  if (editing) {
    return (
      <PackageForm
        initial={editing === "new" ? null : editing}
        categories={categories}
        onCancel={() => setEditing(null)}
        onDone={() => {
          setEditing(null);
          load();
        }}
      />
    );
  }

  return (
    <div>
      <button onClick={() => setEditing("new")} className="btn btn-primary mb-4">+ New package</button>
      {!packages.length && <p>You have no packages yet.</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {packages.map((p) => (
          <div key={p._id} className="card h-full bg-base-200">
            <img src={p.image} alt={p.name} className="h-40 w-full rounded-t-box object-cover" />
            <div className="card-body">
              <h2 className="card-title">{p.name}</h2>
              <p>{p.pricePerPerson} BDT per person, minimum {p.minGuests}</p>
              <span className={`badge ${p.isAvailable ? "badge-secondary" : "badge-ghost"}`}>
                {p.isAvailable ? "Available" : "Unavailable"}
              </span>
              <details>
                <summary className="cursor-pointer">Menu ({p.menuItems.length})</summary>
                <ul className="list-disc pl-5">
                  {p.menuItems.map((m) => <li key={m.id}>{m.name} ({m.category})</li>)}
                </ul>
              </details>
              <div className="card-actions">
                <button onClick={() => setEditing(p)} className="btn btn-sm">Edit</button>
                <button onClick={() => remove(p._id)} className="btn btn-sm btn-error">Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}