import ModulePage from "../admin/components/module-page";
export default function OrdersPage() {
  return (
    <ModulePage
      title="Orders"
      description="Review and manage customer orders."
      columns={["Order", "Customer", "Amount", "Status · Payment"]}
      rows={[]}
      empty="Order data will appear here when connected to the orders API."
    />
  );
}
