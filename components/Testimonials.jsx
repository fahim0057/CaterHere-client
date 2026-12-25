"use client";
import { useEffect, useState } from "react";
import { serverFetch } from "@/lib/api";

export default function Testimonials() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    serverFetch("/reviews")
      .then(setReviews)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <span className="loading loading-spinner loading-lg" />
      </div>
    );
  }
  if (!reviews.length) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <h2 className="mb-8 text-center text-3xl font-bold">What our customers say</h2>
      <div className="grid gap-5 md:grid-cols-3">
        {reviews.map((r) => (
          <figure key={r._id} className="rounded-3xl bg-base-200 p-6">
            <p className="text-primary" aria-label={`${r.rating} out of 5`}>{"★".repeat(r.rating)}</p>
            <blockquote className="my-3">{r.comment}</blockquote>
            <figcaption className="text-sm font-semibold">{r.customerName}, {r.packageName}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
