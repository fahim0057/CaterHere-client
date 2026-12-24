import DashboardShell from "@/components/DashboardShell";

const links = [["Booking Requests", "/dashboard/manager/bookings"]];

export default function Layout({ children }) {
  return <DashboardShell role="manager" links={links}>{children}</DashboardShell>;
}