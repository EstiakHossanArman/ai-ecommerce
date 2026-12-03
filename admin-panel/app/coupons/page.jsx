import ModulePage from "../admin/components/module-page";
export default function CouponsPage() {
  return (
    <ModulePage
      title="Coupons"
      description="Create and manage promotional discounts."
      columns={["Code", "Discount", "Status"]}
      rows={[]}
      empty="No coupons created yet."
    />
  );
}
