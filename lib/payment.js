import { serverFetch } from "./api";

const post = (path, body) =>
  serverFetch(path, {
    method: "POST",
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000), // never load forever
  });

export const startCheckout = (bookingId) => post("/payments/checkout", { bookingId });
export const checkoutVerify = (sessionId) => post("/payments/checkout-verify", { sessionId });