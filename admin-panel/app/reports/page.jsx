import ModulePage from "../admin/components/module-page";
export default function ReportsPage() {
  return (
    <ModulePage
      title="Reports"
      description="Analyze sales, products and store performance."
      columns={["Report", "Period", "Status"]}
      rows={[]}
      empty="Report data will appear here when connected to the reports API."
    />
  );
}
