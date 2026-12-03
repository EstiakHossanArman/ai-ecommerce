import ModulePage from "../admin/components/module-page";
export default function SettingsPage() {
  return (
    <ModulePage
      title="Settings"
      description="Configure store preferences and admin workspace options."
      columns={["Setting", "Value"]}
      rows={[]}
      empty="Settings will appear here when connected to the settings API."
    />
  );
}
