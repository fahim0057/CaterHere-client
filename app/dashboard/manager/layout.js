import DashboardShell from "@/components/DashboardShell";

const links = [
  ["Overview", "/dashboard/manager"],
  ["Booking Requests", "/dashboard/manager/bookings"],
  ["My Packages", "/dashboard/manager/packages"],
  ["Payments", "/dashboard/manager/payments"],
  ["Profile", "/dashboard/manager/profile"],
  ["Events", "/dashboard/manager/events"],
];

export default function Layout({ children }) {
  return <DashboardShell role="manager" links={links}>{children}</DashboardShell>;
}