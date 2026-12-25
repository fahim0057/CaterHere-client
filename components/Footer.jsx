"use client";
import Link from "next/link";
import toast from "react-hot-toast";

export default function Footer() {
  return (
    <footer className=" bg-neutral text-neutral-content">
      <div className="mx-auto grid max-w-6xl gap-6 p-6 md:grid-cols-4">
        <div><p className="text-xl font-bold">🍽️ CaterHere</p><p>Catering for every occasion.</p></div>
        <nav className="flex flex-col gap-1">
          <Link href="/">Home</Link><Link href="/packages">Services</Link>
          <Link href="/about">About Us</Link><Link href="/contact">Contact</Link>
        </nav>
        <div>
          <p>hello@caterhere.com</p><p>+880 1XXX-XXXXXX</p>
          <div className="mt-2 flex gap-3">
            <a href="https://facebook.com" target="_blank" rel="noreferrer">Facebook</a>
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X">𝕏</a>
          </div>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); e.target.reset(); toast("Newsletter is coming soon"); }}>
          <p className="mb-2">Newsletter</p>
          <input type="email" required placeholder="Your email" className="input mb-2 w-full text-base-content" />
          <button className="btn btn-primary btn-sm">Subscribe</button>
        </form>
      </div>
      <p className="p-3 text-center text-sm">© 2026 CaterHere. All rights reserved.</p>
    </footer>
  );
}