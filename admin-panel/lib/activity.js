/** Best-effort audit trail. Never throws — logging must not break the action it records. */
export async function logActivity(db, action, detail = "") {
  try {
    await db.execute("INSERT INTO admin_activity (action, detail) VALUES (?, ?)", [String(action).slice(0, 60), String(detail).slice(0, 300)]);
  } catch (error) {
    console.error("Activity log failed:", error);
  }
}
