"use client";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import PackageForm from "@/components/PackageForm";
import { serverFetch } from "@/lib/api";
import { useConfirm } from "@/components/ConfirmProvider";

export default function AdminPackages() {
  const confirm = useConfirm();
  const [packages, setPackages] = useState(null);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [editing, setEditing] = useState(null);

  const load = useCallback(
    () =>
      Promise.all([
        serverFetch(`/admin/packages?${new URLSearchParams({ search, category })}`),
        serverFetch("/categories"),
      ])
        .then(([list, cats]) => {
          setPackages(list);
          setCategories(cats);
        })
        .catch((e) => toast.error(e.message)),
    [search, category]
  );

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      Promise.all([
        serverFetch(`/admin/packages?${new URLSearchParams({ search, category })}`, { signal: controller.signal }),
        serverFetch("/categories", { signal: controller.signal }),
      ])
        .then(([list, cats]) => {
          if (controller.signal.aborted) return;
          setPackages(list);
          setCategories(cats);
        })
        .catch((e) => { if (!controller.signal.aborted) toast.error(e.message); });
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, category]);

  async function act(path, options, question) {
    if (!(await confirm(question))) return;
    try {
      const data = await serverFetch(path, options);
      toast.success(data.message);
      await load();
    } catch (e) {
      toast.error(e.message);
    }
  }

  if (editing) {
    return (
      <PackageForm initial={editing} categories={categories} basePath="/admin/packages"
        onCancel={() => setEditing(null)}
        onDone={() => { setEditing(null); load(); }} />
    );
  }
  if (!packages) return <span className="loading loading-spinner loading-lg" />;

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">Packages</h1>
      <div className="flex flex-wrap gap-2">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name" className="input" />
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="select">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </div>
      {!packages.length && <p>No packages found.</p>}
      {packages.map((p) => (
        <div key={p._id} className="rounded-box bg-base-200 p-4">
          <p className="font-bold">{p.name} {!p.isVisible && <span className="badge">Hidden</span>}</p>
          <p>{p.categoryName}, {p.pricePerPerson} BDT per person</p>
          <details>
            <summary className="cursor-pointer">Details and menu</summary>
            <p>{p.description}</p>
            <ul className="list-disc pl-5">
              {p.menuItems.map((m) => <li key={m.id}>{m.name} ({m.category}): {m.description}</li>)}
            </ul>
          </details>
          <div className="mt-2 flex gap-2">
            <button onClick={() => setEditing(p)} className="btn btn-sm">Edit</button>
            <button className="btn btn-sm btn-outline"
              onClick={() => act(`/admin/packages/${p._id}/visibility`,
                { method: "PATCH", body: JSON.stringify({ isVisible: !p.isVisible }) },
                `${p.isVisible ? "Hide" : "Show"} this package?`)}>
              {p.isVisible ? "Hide" : "Show"}
            </button>
            <button className="btn btn-sm btn-error"
              onClick={() => act(`/admin/packages/${p._id}`, { method: "DELETE" }, "Remove this package?")}>
              Remove
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
