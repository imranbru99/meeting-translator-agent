export const PERMISSIONS = [
  { key: "desk.access", description: "Open the minutes desk" },
  { key: "admin.access", description: "Open the admin ledger" },
  { key: "sessions.read", description: "Read sessions and minute lines" },
  { key: "sessions.write", description: "Create and edit sessions you are allowed to change" },
  { key: "sessions.delete", description: "Delete any session" },
  { key: "glossary.read", description: "Read glossary terms" },
  { key: "glossary.write", description: "Create, edit, and delete glossary terms" },
  { key: "users.read", description: "Read user accounts" },
  { key: "users.write", description: "Create and edit user accounts" },
  { key: "users.delete", description: "Delete user accounts" },
  { key: "roles.read", description: "Read roles and permissions" },
  { key: "roles.write", description: "Create and edit roles" },
  { key: "settings.write", description: "Edit workspace settings, including minutesEnabled" },
  { key: "jobs.read", description: "Read the job queue" },
  { key: "jobs.run", description: "Enqueue and run MINUTES_BUILD jobs" },
  { key: "blog.write", description: "Edit journal posts" },
  { key: "audit.read", description: "Read the audit log" },
  { key: "audit.write", description: "Remove audit entries" },
  { key: "notifications.write", description: "Send and remove notifications" },
  { key: "export.lines", description: "Export every minute line as CSV" },
  { key: "media.write", description: "Edit media records" },
  { key: "testimonials.write", description: "Edit testimonials" },
  { key: "pricing.write", description: "Edit pricing plans" },
  { key: "contacts.read", description: "Read contact messages" },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

const ALL = PERMISSIONS.map((item) => item.key);

export const ROLE_GRANTS: Record<"ADMIN" | "STAFF" | "USER", PermissionKey[]> = {
  ADMIN: ALL,
  STAFF: ALL.filter((key) => key !== "roles.write" && key !== "users.delete"),
  USER: ["desk.access", "sessions.read", "sessions.write", "glossary.read"],
};

export const SYSTEM_ROLES = ["ADMIN", "STAFF", "USER"] as const;

export function isSystemRole(name: string): name is (typeof SYSTEM_ROLES)[number] {
  return (SYSTEM_ROLES as readonly string[]).includes(name);
}
