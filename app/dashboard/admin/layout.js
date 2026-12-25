import DashboardShell from "@/components/DashboardShell";

const links = [
  ["Overview", "/dashboard/admin"],
  ["Customers", "/dashboard/admin/customers"],
  ["Managers", "/dashboard/admin/managers"],
  ["Packages", "/dashboard/admin/packages"],
  ["Categories", "/dashboard/admin/categories"],
  ["Bookings", "/dashboard/admin/bookings"],
  ["Transactions", "/dashboard/admin/transactions"],
];

export default function Layout({ children }) {
  return <DashboardShell role="admin" links={links}>{children}</DashboardShell>;
}