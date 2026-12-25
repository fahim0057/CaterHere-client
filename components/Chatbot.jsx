"use client";
import { useState } from "react";

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! Tell me your event, guest count, budget and food preferences." },
  ]);

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
        signal: AbortSignal.timeout(60000),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessages([...next, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      {open && (
        <section className="flex h-[min(30rem,70vh)] w-[min(22rem,calc(100vw-2rem))] flex-col rounded-3xl bg-base-100 shadow-xl">
          <h2 className="rounded-t-3xl bg-neutral p-3 font-bold text-neutral-content">CaterHere Assistant</h2>
          <div className="flex-1 overflow-y-auto p-3">
            {messages.map((m, i) => (
              <div key={i} className={`chat ${m.role === "user" ? "chat-end" : "chat-start"}`}>
                <div className={`chat-bubble whitespace-pre-wrap ${m.role === "user" ? "chat-bubble-primary" : ""}`}>
                  {m.content}
                </div>
              </div>
            ))}
            {loading && <span className="loading loading-dots" />}
            {error && <p className="text-sm text-error">{error}</p>}
          </div>
          <form onSubmit={send} className="flex gap-2 p-3">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask a question" className="input flex-1" />
            <button disabled={loading} className="btn btn-primary">Send</button>
          </form>
        </section>
      )}
      <button onClick={() => setOpen(!open)} className="btn btn-primary rounded-full shadow-lg">
        {open ? "Close chat" : "Ask CaterHere"}
      </button>
    </div>
  );
}