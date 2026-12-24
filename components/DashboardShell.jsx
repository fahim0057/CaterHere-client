"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { authClient } from "@/lib/auth-client";

export default function DashboardShell({ role, links, children }) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const userRole = session?.user?.role;

  useEffect(() => {
    if (isPending) return;
    if (!userRole) router.replace("/login");
    else if (userRole !== role) router.replace(`/dashboard/${userRole}`);
  }, [isPending, userRole, role, router]);

  if (isPending || userRole !== role) {
    return <div className="flex justify-center p-16"><span className="loading loading-spinner loading-lg" /></div>;
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="bg-base-200 p-4 md:w-60">
        <p className="font-bold">{session.user.name}</p>
        <p className="mb-3 text-sm capitalize">{role}</p>
        <ul className="menu menu-horizontal w-full md:menu-vertical">
          {links.map(([label, href]) => (
            <li key={href}><Link href={href}>{label}</Link></li>
          ))}
        </ul>
      </aside>
      <section className="min-w-0 flex-1 p-4">{children}</section>
    </div>
  );
}