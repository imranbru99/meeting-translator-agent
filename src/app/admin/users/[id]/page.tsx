import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { DeleteForm } from "@/components/delete-form";
import { Flash } from "@/components/flash";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { deleteUser, saveUser } from "@/server/admin-actions";

export default async function UserDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const actor = await requireAdmin();
  const { id } = await params;
  const query = await searchParams;
  const [user, roles] = await Promise.all([
    prisma.user.findUnique({ where: { id }, include: { role: true, _count: { select: { sessions: true } } } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!user) notFound();
  const canWrite = hasPermission(actor, "users.write");
  const canDelete = hasPermission(actor, "users.delete") && user.id !== actor.id;
  return (
    <div className="grid gap-5">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <div>
        <p className="kicker">{user.role.name}</p>
        <h1 className="mt-2">{user.name}</h1>
        <p className="muted mt-2">
          {user.email} · {user._count.sessions} sessions
        </p>
      </div>
      {canWrite ? (
        <ActionForm action={saveUser} submitLabel="Save account">
          <input type="hidden" name="id" value={user.id} />
          <label className="field">
            <span>Name</span>
            <input name="name" defaultValue={user.name} required />
          </label>
          <label className="field">
            <span>Email</span>
            <input name="email" type="email" defaultValue={user.email} required />
          </label>
          <label className="field">
            <span>Role</span>
            <select name="roleId" defaultValue={user.roleId}>
              {roles.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Bio</span>
            <textarea name="bio" defaultValue={user.bio} style={{ minHeight: "6rem" }} />
          </label>
          <label className="field">
            <span>New password</span>
            <input name="password" type="text" autoComplete="new-password" placeholder="Leave blank to keep the current password" />
          </label>
        </ActionForm>
      ) : (
        <p className="empty">You can read this account and cannot change it.</p>
      )}
      {canDelete ? (
        <DeleteForm
          action={deleteUser}
          id={user.id}
          label="Delete account"
          message="Delete this account and the sessions they own?"
        />
      ) : (
        <p className="muted text-sm">
          {hasPermission(actor, "users.delete")
            ? "You cannot delete the account you are signed in with."
            : "Staff cannot delete users."}
        </p>
      )}
    </div>
  );
}
