"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import PackageCard from "@/components/PackageCard";
import { serverFetch } from "@/lib/api";

const initial = { search: "", category: "", minPrice: "", maxPrice: "", sort: "newest", page: 1 };

const spinner = (
  <div className="flex justify-center p-16">
    <span className="loading loading-spinner loading-lg" />
  </div>
);

function PackageList({ category }) {
  const [filters, setFilters] = useState({ ...initial, category });
  const [categories, setCategories] = useState([]);
  const [result, setResult] = useState({});
  const query = new URLSearchParams(filters).toString();
  const loading = result.query !== query;

  useEffect(() => {
    serverFetch("/categories").then(setCategories).catch(() => {});
  }, []);

  // Wait 300ms after typing before asking the server
  useEffect(() => {
    let ignore = false;
    const timer = setTimeout(async () => {
      try {
        const data = await serverFetch(`/packages?${query}`);
        if (!ignore) setResult({ query, data });
      } catch (error) {
        if (!ignore) setResult({ query, error: error.message });
      }
    }, 300);
    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [query]);

  const field = (name) => ({
    value: filters[name],
    onChange: (e) => setFilters({ ...filters, [name]: e.target.value, page: 1 }),
  });
  const goTo = (page) => setFilters({ ...filters, page });
  const { data, error } = result;

  return (
    <main className="mx-auto max-w-6xl p-4">
      <h1 className="mb-4 text-3xl font-bold">Catering Services</h1>

      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
        <input {...field("search")} placeholder="Search by name" className="input w-full lg:col-span-2" />
        <select {...field("category")} className="select w-full">
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
        <input {...field("minPrice")} type="number" min="0" placeholder="Min price" className="input w-full" />
        <input {...field("maxPrice")} type="number" min="0" placeholder="Max price" className="input w-full" />
        <select {...field("sort")} className="select w-full">
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>
      <button onClick={() => setFilters(initial)} className="btn btn-sm btn-ghost mb-4">Clear filters</button>

      {loading ? (
        spinner
      ) : error ? (
        <div role="alert" className="alert alert-error">{error}</div>
      ) : data.total === 0 ? (
        <p className="p-16 text-center">No packages match your filters.</p>
      ) : (
        <>
          <p className="mb-3">{data.total} packages available</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.packages.map((item) => (
              <PackageCard key={item._id} item={item} />
            ))}
          </div>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button disabled={data.page <= 1} onClick={() => goTo(data.page - 1)} className="btn btn-sm">
              Previous
            </button>
            <span>Page {data.page} of {data.totalPages}</span>
            <button disabled={data.page >= data.totalPages} onClick={() => goTo(data.page + 1)} className="btn btn-sm">
              Next
            </button>
          </div>
        </>
      )}
    </main>
  );
}

// Reads ?category=... from the home page links
function FromUrl() {
  const category = useSearchParams().get("category") || "";
  return <PackageList key={category} category={category} />;
}

export default function PackagesPage() {
  return (
    <Suspense fallback={spinner}>
      <FromUrl />
    </Suspense>
  );
}