"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import PackageCard from "@/components/PackageCard";
import { serverFetch } from "@/lib/api";
import Testimonials from "@/components/Testimonials"
import { motion } from "motion/react";
import ScrollReveal from "@/components/ScrollReveal";

// Replace with your own ImgBB direct links
const IMG = {
  hero: "https://i.ibb.co.com/Y4VB249s/image-MAHeux-NLqxc.png",
  steps: "https://i.ibb.co.com/CFFqm2f/image-MAHeuzo-DGIk.png",
  faq: "https://i.ibb.co.com/FPGrJcQ/image-MAHeu48-Ex3g.png",
};
const STEPS = [
  ["Explore packages", "See every dish and the price per person."],
  ["Send your request", "Tell us the date, place and guest count."],
  ["Get confirmation", "The caterer accepts. No advance payment."],
  ["Enjoy, then pay", "Pay online after your event is completed."],
];
const BENEFITS = ["Verified catering partners", "Flexible packages", "Transparent pricing", "Easy booking management", "Secure online payments"];
const FAQS = [
  ["When do I pay?", "After the caterer marks your event as completed. You pay the full amount online."],
  ["How is the total calculated?", "The package price per person multiplied by your number of guests."],
  ["Can I cancel a booking?", "Yes, while the request is still pending."],
];

export default function Home() {
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    serverFetch("/packages?limit=3").then(setData).catch(() => setData({ packages: [], total: 0 }));
    serverFetch("/categories").then(setCategories).catch(() => {});
  }, []);

  const tiles = [
    [data?.total ?? "…", "Packages to choose from"],
    [categories.length || "…", "Kinds of events"],
    ["0 BDT", "Advance payment"],
    ["4", "Steps to your feast"],
  ];

  return (
    <ScrollReveal>
      <section className="bg-neutral bg-cover bg-center text-white"
        style={{ backgroundImage: `linear-gradient(90deg, #33262ef2, #33262e99), url(${IMG.hero})` }}>
        <div className="mx-auto grid min-h-[34rem] max-w-6xl items-center gap-10 p-6 lg:grid-cols-[3fr_2fr]">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <h1 className="text-4xl font-bold leading-tight md:text-6xl">
              Good food for your guests, <span className="text-secondary">no advance</span> from you.
            </h1>
            <p className="my-5 max-w-lg text-lg">Compare catering packages, see the full menu and pay only after your event.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/packages" className="btn btn-secondary rounded-full">Explore Catering Services</Link>
              <Link href="/contact" className="btn btn-outline rounded-full">Become a Catering Partner</Link>
            </div>
          </motion.div>
          <div className="grid grid-cols-2 gap-4 text-base-content">
            {tiles.map(([value, label], i) => (
              <div key={label} className={`rounded-3xl p-5 ${i % 3 === 0 ? "bg-neutral text-neutral-content" : "bg-base-200"} ${i % 2 ? "translate-y-4" : ""}`}>
                <p className="text-3xl font-bold">{value}</p>
                <p className="text-sm">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16">
        <h2 className="mb-8 text-center text-3xl font-bold">Catering for every occasion</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          {categories.map((c) => (
            <Link key={c._id} href={`/packages?category=${c._id}`}
              className="relative flex h-56 flex-col justify-end overflow-hidden rounded-3xl bg-neutral p-6 text-white transition hover:-translate-y-1">
              <img src={c.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-neutral via-neutral/70 to-transparent" />
              <div className="relative">
                <h3 className="text-xl font-bold">{c.name}</h3>
                <p className="text-sm">{c.description}</p>
              </div>
              <span className="absolute right-4 top-4 grid size-10 place-items-center rounded-full bg-white text-neutral">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="mb-8 text-center text-3xl font-bold">Featured packages</h2>
        {!data ? (
          <div className="flex justify-center"><span className="loading loading-spinner loading-lg" /></div>
        ) : !data.packages.length ? (
          <p className="text-center">No packages available yet.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {data.packages.map((p) => <PackageCard key={p._id} item={p} />)}
          </div>
        )}
        <div className="mt-8 text-center"><Link href="/packages" className="btn btn-primary rounded-full">View all packages</Link></div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="mb-10 text-center text-3xl font-bold">How CaterHere works</h2>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([title, text], i) => (
            <div key={title} className="relative pt-6">
              <span className="absolute left-1/2 top-0 z-10 -translate-x-1/2 rounded-2xl bg-base-200 px-4 py-3 text-xl font-bold text-primary">{i + 1}</span>
              <img src={IMG.steps} alt="" className="h-56 w-full rounded-3xl object-cover" />
              <div className="relative mx-4 -mt-14 min-h-32 rounded-3xl bg-neutral p-4 text-center text-neutral-content">
                <h3 className="font-bold">{title}</h3>
                <p className="mt-1 text-sm">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-base-200 px-4 py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
          <div className="space-y-3">
            <h2 className="mb-5 text-3xl font-bold">Common questions</h2>
            {FAQS.map(([q, a], i) => (
              <details key={q} name="faq" open={i === 0} className="collapse collapse-arrow rounded-3xl bg-base-100">
                <summary className="collapse-title font-semibold">{q}</summary>
                <div className="collapse-content">{a}</div>
              </details>
            ))}
          </div>
          <img src={IMG.faq} alt="Catering team at work" className="aspect-square w-full rounded-3xl object-cover" />
        </div>
      </section>

      <section className="px-4 py-16 text-center">
        <h2 className="mb-5 text-3xl font-bold">Why choose CaterHere?</h2>
        <div className="mx-auto flex max-w-3xl flex-wrap justify-center gap-3">
          {BENEFITS.map((b) => <span key={b} className="badge badge-secondary badge-lg">{b}</span>)}
        </div>
      </section>

      <Testimonials />

      <section className="bg-primary px-4 py-16 text-center text-primary-content">
        <h2 className="mb-5 text-3xl font-bold">Run a catering business?</h2>
        <Link href="/contact" className="btn btn-secondary rounded-full">Join as a partner</Link>
      </section>
    </ScrollReveal>
  );
}