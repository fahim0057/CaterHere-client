"use client";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { serverFetch } from "@/lib/api";

const empty = { name: "", description: "", image: "" };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(empty);

  const load = useCallback(
    () => serverFetch("/categories").then(setCategories).catch((e) => toast.error(e.message)),
    []
  );
  useEffect(() => { load(); }, [load]);

  async function send(path, method, body) {
    try {
      const data = await serverFetch(path, { method, body: body && JSON.stringify(body) });
      toast.success(data.message);
      setForm(empty);
      await load();
    } catch (e) {
      toast.error(e.message);
    }
  }

  function save(e) {
    e.preventDefault();
    send(form._id ? `/categories/${form._id}` : "/categories", form._id ? "PUT" : "POST", form);
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Categories</h1>
      <form onSubmit={save} className="max-w-md space-y-2">
        {Object.keys(empty).map((key) => (
          <input key={key} required placeholder={key === "image" ? "Image URL" : key} value={form[key]}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="input w-full" />
        ))}
        <button className="btn btn-primary">{form._id ? "Update" : "Add"} category</button>
        {form._id && <button type="button" onClick={() => setForm(empty)} className="btn ml-2">Cancel</button>}
      </form>
      {categories.map((c) => (
        <div key={c._id} className="flex items-center gap-3 rounded-box bg-base-200 p-3">
          <img src={c.image} alt={c.name} className="h-16 w-24 rounded object-cover" />
          <div className="flex-1">
            <p className="font-bold">{c.name}</p>
            <p className="text-sm">{c.description}</p>
          </div>
          <button onClick={() => setForm(c)} className="btn btn-sm">Edit</button>
          <button className="btn btn-sm btn-error"
            onClick={() => window.confirm(`Delete ${c.name}?`) && send(`/categories/${c._id}`, "DELETE")}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}