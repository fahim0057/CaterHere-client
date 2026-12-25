import DashboardShell from "@/components/DashboardShell";

const links = [
  ["Customers", "/dashboard/admin/customers"],
  ["Managers", "/dashboard/admin/managers"],
  ["Packages", "/dashboard/admin/packages"],
  ["Categories", "/dashboard/admin/categories"],
];

export default function Layout({ children }) {
  return <DashboardShell role="admin" links={links}>{children}</DashboardShell>;
}