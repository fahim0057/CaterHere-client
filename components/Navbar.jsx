"use client";
import Link from "next/link";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import NotificationBell from "@/components/NotificationBell";

const links = [
  ["Home", "/"],
  ["Catering Services", "/packages"],
  ["About Us", "/about"],
  ["Contact", "/contact"],
];

export default function Navbar() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const items = links.map(([label, href]) => (
    <li key={href}><Link href={href}>{label}</Link></li>
  ));

  async function logout() {
    const { error } = await authClient.signOut();
    if (error) return toast.error("Logout failed");
    window.location.href = "/";
  }

  return (
    <header className="navbar bg-base-200 px-4 shadow-sm">
      <div className="navbar-start">
        <div className="dropdown lg:hidden">
          <button className="btn btn-ghost" aria-label="Open menu">☰</button>
          <ul className="dropdown-content menu bg-base-100 rounded-box z-10 w-52 p-2 shadow">{items}</ul>
        </div>
        <Link href="/" className="text-xl font-bold text-primary">🍽️ CaterHere</Link>
      </div>

      <nav className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal">{items}</ul>
      </nav>

      <div className="navbar-end gap-2">
        {isPending ? (
          <span className="loading loading-spinner" />
        ) : user ? (
          <>
            <NotificationBell />
            <div className="dropdown dropdown-end">
              <button className="btn btn-ghost btn-circle avatar" aria-label="Account menu">
                <div className="w-10 rounded-full">
                  <img src={user.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}`} alt={user.name} />
                </div>
              </button>
              <ul className="dropdown-content menu bg-base-100 rounded-box z-10 w-52 p-2 shadow">
                <li className="menu-title">{user.name}</li>
                <li><Link href={`/dashboard/${user.role}`}>Dashboard</Link></li>
                <li><button onClick={logout}>Logout</button></li>
              </ul>
            </div>
          </>
        ) : (
          <>
            <Link href="/login" className="btn btn-ghost btn-sm">Login</Link>
            <Link href="/register" className="btn btn-primary btn-sm">Register</Link>
          </>
        )}
      </div>
    </header>
  );
}