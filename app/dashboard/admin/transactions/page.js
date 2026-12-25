import PaymentList from "@/components/PaymentList";
import PaymentSummary from "@/components/PaymentSummary";

export const instant = false;

export default function Page() {
  return (
    <>
      <PaymentSummary role="admin" />
      <PaymentList role="admin" />
    </>
  );
}