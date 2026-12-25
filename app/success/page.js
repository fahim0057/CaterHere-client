"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { checkoutVerify } from "@/lib/payment";

const spinner = (
  <div className="flex justify-center p-16">
    <span className="loading loading-spinner loading-lg" />
  </div>
);

function Success() {
  const sessionId = useSearchParams().get("session_id");
  const router = useRouter();
  const [state, setState] = useState({ status: "checking" });
  const sent = useRef(false);

  const verify = useCallback(
    () =>
      checkoutVerify(sessionId)
        .then(() => {
          setState({ status: "paid" });
          toast.success("Payment successful! 🎉");
        })
        .catch((e) => setState({ status: "error", message: e.message })),
    [sessionId]
  );

  useEffect(() => {
    if (!sessionId || sent.current) return; // avoids a double request
    sent.current = true;
    verify();
  }, [sessionId, verify]);

  useEffect(() => {
    if (state.status !== "paid") return;
    const timer = setTimeout(() => router.replace("/dashboard/customer/bookings"), 2500);
    return () => clearTimeout(timer);
  }, [state.status, router]);

  if (!sessionId) return <p className="p-16 text-center">No payment session found.</p>;
  if (state.status === "checking") return spinner;

  return (
    <main className="p-16 text-center">
      {state.status === "paid" ? (
        <>
          <h1 className="text-2xl font-bold text-secondary">Payment successful 🎉</h1>
          <p className="mt-2 text-sm opacity-70">Redirecting to your bookings…</p>
        </>
      ) : (
        <>
          <p className="mb-3 text-error">{state.message}</p>
          <button
            className="btn btn-primary mr-2"
            onClick={() => {
              setState({ status: "checking" });
              verify();
            }}
          >
            Try again
          </button>
        </>
      )}
      <Link href="/dashboard/customer/bookings" className="btn btn-outline mt-4">My bookings</Link>
    </main>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={spinner}>
      <Success />
    </Suspense>
  );
}
