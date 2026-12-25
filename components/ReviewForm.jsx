"use client";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { serverFetch } from "@/lib/api";

export default function ReviewForm({ bookingId }) {
  const [review, setReview] = useState(undefined);

  useEffect(() => {
    serverFetch(`/reviews/booking/${bookingId}`).then(setReview).catch((e) => toast.error(e.message));
  }, [bookingId]);

  async function submit(e) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    try {
      const data = await serverFetch("/reviews", {
        method: "POST",
        body: JSON.stringify({ ...form, bookingId }),
      });
      toast.success(data.message);
      setReview(form);
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (review === undefined) return null;
  if (review) return <p>Your review: {review.rating}/5, “{review.comment}”</p>;

  return (
    <form onSubmit={submit} className="max-w-md space-y-2">
      <h2 className="text-xl font-bold">Leave a review</h2>
      <select name="rating" defaultValue="5" className="select w-full">
        {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}
      </select>
      <textarea name="comment" required maxLength={500} placeholder="How was the food and service?" className="textarea w-full" />
      <button className="btn btn-primary">Submit review</button>
    </form>
  );
}