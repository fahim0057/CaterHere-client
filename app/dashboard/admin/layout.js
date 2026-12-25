import DashboardShell from "@/components/DashboardShell";

const links = [["Customers", "/dashboard/admin/customers"], ["Managers", "/dashboard/admin/managers"]];

export default function Layout({ children }) {
  return <DashboardShell role="admin" links={links}>{children}</DashboardShell>;
}