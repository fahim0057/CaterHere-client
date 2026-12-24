"use client";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { serverFetch } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

const spinner = (
  <div className="flex justify-center p-16">
    <span className="loading loading-spinner loading-lg" />
  </div>
);

function BookingForm() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [item, setItem] = useState(null);
  const [error, setError] = useState("");
  const [guests, setGuests] = useState("");
  const [saving, setSaving] = useState(false);
  // Tomorrow or later, in Bangladesh time (calculated once)
  const [minDate] = useState(() =>
    new Date(Date.now() + 86400000).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" })
  );

  // Wait for the session check, so a refresh doesn't send logged-in users to login
  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
  }, [isPending, session, router]);

  useEffect(() => {
    serverFetch(`/packages/${id}`).then(setItem).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="p-16 text-center">{error}</p>;
  if (isPending || !session || !item) return spinner;
  if (session.user.role !== "customer") {
    return <p className="p-16 text-center">Only customers can book packages.</p>;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.target));
    setSaving(true);
    try {
      await serverFetch("/bookings", {
        method: "POST",
        body: JSON.stringify({ ...form, packageId: id }),
      });
      toast.success("Booking request sent");
      router.push(`/packages/${id}`);
    } catch (err) {
      toast.error(err.message);
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-lg p-4">
      <h1 className="text-2xl font-bold">Book {item.name}</h1>
      <p className="mb-4">
        {item.pricePerPerson} BDT per person, minimum {item.minGuests} guests
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input name="eventType" required placeholder="Event type (e.g. Wedding)" className="input w-full" />
        <label className="text-sm">
          Event date
          <input name="eventDate" type="date" min={minDate} required className="input w-full" />
        </label>
        <input name="location" required placeholder="Event location" className="input w-full" />
        <input name="phone" type="tel" required placeholder="Contact number" className="input w-full" />
        <input
          name="guests"
          type="number"
          min={item.minGuests}
          required
          placeholder="Number of guests"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          className="input w-full"
        />
        <textarea name="instructions" placeholder="Special requirements (optional)" className="textarea w-full" />
        <p className="text-lg font-semibold">
          Total: {(Number(guests) * item.pricePerPerson).toLocaleString()} BDT
        </p>
        <p className="text-sm">You pay only after the event is completed.</p>
        <button disabled={saving} className="btn btn-primary">
          {saving ? <span className="loading loading-spinner" /> : "Send booking request"}
        </button>
      </form>
    </main>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={spinner}>
      <BookingForm />
    </Suspense>
  );
}