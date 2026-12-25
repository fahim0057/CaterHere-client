import DashboardShell from "@/components/DashboardShell";

const links = [
  ["Overview", "/dashboard/customer"],
  ["My Bookings", "/dashboard/customer/bookings"],
  ["Payments", "/dashboard/customer/payments"],
  ["Explore Packages", "/dashboard/customer/packages"],
  ["Profile", "/dashboard/customer/profile"],
];

export default function Layout({ children }) {
  return <DashboardShell role="customer" links={links}>{children}</DashboardShell>;
}