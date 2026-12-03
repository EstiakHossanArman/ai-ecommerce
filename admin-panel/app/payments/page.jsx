import ModulePage from "../admin/components/module-page";
export default function PaymentsPage() {
  return (
    <ModulePage
      title="Payments"
      description="Review payment records and transaction status."
      columns={["Order", "Method", "Amount", "Status"]}
      rows={[]}
      empty="Payment data will appear here when connected to the payments API."
    />
  );
}
