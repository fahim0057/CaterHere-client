import DashboardShell from "@/components/DashboardShell";

const links = [["Booking Requests", "/dashboard/manager/bookings"], ["Payments", "/dashboard/manager/payments"], ["My Packages", "/dashboard/manager/packages"]];

export default function Layout({ children }) {
  return <DashboardShell role="manager" links={links}>{children}</DashboardShell>;
}