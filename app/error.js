"use client";
import Link from "next/link";

export default function ErrorPage({ reset }) {
  return (
    <main className="p-20 text-center">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <button onClick={() => reset()} className="btn btn-primary m-3">Try again</button>
      <Link href="/" className="btn">Go home</Link>
    </main>
  );
}