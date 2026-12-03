import ModulePage from "../admin/components/module-page";
export default function CustomersPage() {
  return (
    <ModulePage
      title="Customers"
      description="View customer accounts and order history."
      columns={["Customer", "Orders", "Status"]}
      rows={[]}
      empty="Customer data will appear here when connected to the customer API."
    />
  );
}
