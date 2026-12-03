import ModulePage from "../admin/components/module-page";
export default function InventoryPage() {
  return (
    <ModulePage
      title="Inventory"
      description="Monitor stock levels and availability."
      columns={["Product", "Stock", "Status"]}
      rows={[]}
      empty="Inventory data will appear here when connected to the product API."
    />
  );
}
