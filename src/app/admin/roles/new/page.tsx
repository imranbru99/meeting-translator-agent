import { ActionForm } from "@/components/action-form";
import { RoleFields } from "@/components/role-fields";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { errorRedirect } from "@/lib/http";
import { saveRole } from "@/server/admin-actions";

export default async function NewRolePage() {
  const actor = await requireAdmin();
  if (!hasPermission(actor, "roles.write")) errorRedirect("/admin/roles", "You cannot edit roles.");
  return (
    <div className="grid gap-5">
      <div>
        <p className="kicker">Roles</p>
        <h1 className="mt-2">New role</h1>
        <p className="muted mt-2">Use a short name. ADMIN, STAFF, and USER already exist and keep their rules.</p>
      </div>
      <ActionForm action={saveRole} submitLabel="Create role">
        <RoleFields selected={["desk.access", "sessions.read"]} />
      </ActionForm>
    </div>
  );
}
