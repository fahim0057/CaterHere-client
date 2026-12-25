"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { serverFetch } from "@/lib/api";

const FOOD_TYPES = ["Appetizer", "Main Course", "Dessert", "Beverage"];
const newItem = () => ({ id: crypto.randomUUID(), name: "", description: "", category: "Main Course", image: "" });
const empty = {
  name: "", description: "", categoryId: "", image: "", pricePerPerson: "",
  minGuests: "", additionalInfo: "", isAvailable: true,
};

export default function PackageForm({ initial, categories, onDone, onCancel, basePath = "/packages" }) {
  const [form, setForm] = useState(() => initial || { ...empty, menuItems: [newItem()] });
  const [saving, setSaving] = useState(false);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setItem = (id, key, value) =>
    set("menuItems", form.menuItems.map((m) => (m.id === id ? { ...m, [key]: value } : m)));
  const input = (key, props) => (
    <input {...props} required value={form[key]} onChange={(e) => set(key, e.target.value)} className="input w-full" />
  );

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.menuItems.length) return toast.error("Add at least one menu item");
    setSaving(true);
    try {
      await serverFetch(initial ? `${basePath}/${initial._id}` : basePath, {
        method: initial ? "PUT" : "POST",
        body: JSON.stringify(form),
      });
      toast.success(initial ? "Package updated" : "Package created");
      onDone();
    } catch (err) {
      toast.error(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-3">
      <h1 className="text-2xl font-bold">{initial ? "Edit package" : "New package"}</h1>
      {input("name", { placeholder: "Package name" })}
      <textarea required placeholder="Description" value={form.description}
        onChange={(e) => set("description", e.target.value)} className="textarea w-full" />
      <select required value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)} className="select w-full">
        <option value="">Choose a category</option>
        {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
      </select>
      {input("image", { type: "url", placeholder: "Package image URL" })}
      {input("pricePerPerson", { type: "number", min: 1, placeholder: "Price per person (BDT)" })}
      {input("minGuests", { type: "number", min: 1, placeholder: "Minimum guests" })}
      <textarea placeholder="Additional information" value={form.additionalInfo}
        onChange={(e) => set("additionalInfo", e.target.value)} className="textarea w-full" />
      <label className="flex items-center gap-2">
        <input type="checkbox" className="checkbox" checked={form.isAvailable}
          onChange={(e) => set("isAvailable", e.target.checked)} />
        Available for booking
      </label>

      <h2 className="text-xl font-bold">Menu items</h2>
      {form.menuItems.map((m) => (
        <fieldset key={m.id} className="space-y-2 rounded-box bg-base-200 p-3">
          <input required placeholder="Item name" value={m.name}
            onChange={(e) => setItem(m.id, "name", e.target.value)} className="input w-full" />
          <input required placeholder="Short description" value={m.description}
            onChange={(e) => setItem(m.id, "description", e.target.value)} className="input w-full" />
          <select value={m.category} onChange={(e) => setItem(m.id, "category", e.target.value)} className="select w-full">
            {FOOD_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
          <input type="url" placeholder="Image URL (optional)" value={m.image}
            onChange={(e) => setItem(m.id, "image", e.target.value)} className="input w-full" />
          <button type="button" className="btn btn-sm btn-ghost text-error"
            onClick={() => set("menuItems", form.menuItems.filter((x) => x.id !== m.id))}>
            Remove item
          </button>
        </fieldset>
      ))}
      <button type="button" className="btn btn-sm btn-outline" onClick={() => set("menuItems", [...form.menuItems, newItem()])}>
        + Add menu item
      </button>

      <div className="flex gap-2">
        <button disabled={saving} className="btn btn-primary">
          {saving ? <span className="loading loading-spinner" /> : "Save package"}
        </button>
        <button type="button" onClick={onCancel} className="btn">Cancel</button>
      </div>
    </form>
  );
}