import { ActionForm } from "@/components/action-form";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { errorRedirect } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { saveUser } from "@/server/admin-actions";

export default async function NewUserPage() {
  const actor = await requireAdmin();
  if (!hasPermission(actor, "users.write")) errorRedirect("/admin/users", "You cannot edit users.");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  return (
    <div className="grid gap-5">
      <div>
        <p className="kicker">People</p>
        <h1 className="mt-2">New account</h1>
      </div>
      <ActionForm action={saveUser} submitLabel="Create account">
        <label className="field">
          <span>Name</span>
          <input name="name" required minLength={2} />
        </label>
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" required />
        </label>
        <label className="field">
          <span>Password</span>
          <input name="password" type="text" required minLength={8} autoComplete="new-password" />
        </label>
        <label className="field">
          <span>Role</span>
          <select name="roleId" defaultValue={roles.find((role) => role.name === "USER")?.id}>
            {roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Bio</span>
          <textarea name="bio" style={{ minHeight: "6rem" }} />
        </label>
      </ActionForm>
    </div>
  );
}
