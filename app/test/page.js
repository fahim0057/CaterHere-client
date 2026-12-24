"use client";
import { useState } from "react";
import { serverFetch } from "@/lib/api";

export default function TestPage() {
  const [result, setResult] = useState("");

  async function test() {
    try {
      setResult(JSON.stringify(await serverFetch("/protected")));
    } catch (error) {
      setResult(error.message);
    }
  }

  return (
    <main className="p-8">
      <button onClick={test} className="btn btn-primary">Test server login</button>
      <p className="mt-4 break-all">{result}</p>
    </main>
  );
}