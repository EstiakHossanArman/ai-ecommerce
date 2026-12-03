import ModulePage from "../admin/components/module-page";
export default function CategoriesPage() {
  return (
    <ModulePage
      title="Categories"
      description="Organize products into manageable collections."
      columns={["Category", "Products", "Status"]}
      rows={[]}
      empty="Category data will appear here when connected to the categories API."
    />
  );
}
