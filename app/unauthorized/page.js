import Link from "next/link";

export default function Unauthorized() {
  return (
    <main className="p-20 text-center">
      <h1 className="text-5xl font-bold">403</h1>
      <p className="my-4">Your account doesn’t have access to that page.</p>
      <Link href="/" className="btn btn-primary mr-2">Go home</Link>
      <Link href="/login" className="btn btn-outline">Use another account</Link>
    </main>
  );
}