"use client";
import { useState } from "react";
import BookingList from "@/components/BookingList";

const TABS = {
  Upcoming: ["confirmed", "preparation"],
  Ongoing: ["in_progress"],
  Completed: ["completed"],
};

export default function Page() {
  const [tab, setTab] = useState("Upcoming");

  return (
    <div className="space-y-4">
      <div role="tablist" className="tabs tabs-box">
        {Object.keys(TABS).map((name) => (
          <button key={name} role="tab" onClick={() => setTab(name)}
            className={`tab ${tab === name ? "tab-active" : ""}`}>
            {name}
          </button>
        ))}
      </div>
      <BookingList role="manager" statuses={TABS[tab]} />
    </div>
  );
}