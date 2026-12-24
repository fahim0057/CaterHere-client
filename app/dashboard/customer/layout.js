import DashboardShell from "@/components/DashboardShell";

const links = [["My Bookings", "/dashboard/customer/bookings"], ["Explore Packages", "/packages"],["Payments", "/dashboard/customer/payments"]];

export default function Layout({ children }) {
  return <DashboardShell role="customer" links={links}>{children}</DashboardShell>;
}