import { Suspense } from "react";
import BookingDetails from "@/components/BookingDetails";

export const instant = false;

export default function Page() {
  return (
    <Suspense fallback={<span className="loading loading-spinner loading-lg" />}>
      <BookingDetails role="customer" />
    </Suspense>
  );
}