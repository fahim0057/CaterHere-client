import Link from "next/link";

export default function NotFound() {
  return (
    <main className="p-20 text-center">
      <h1 className="text-5xl font-bold">404</h1>
      <p className="my-4">We couldn’t find that page.</p>
      <Link href="/" className="btn btn-primary">Go home</Link>
    </main>
  );
}