import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { DeleteForm } from "@/components/delete-form";
import { Flash } from "@/components/flash";
import { RoleFields } from "@/components/role-fields";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { isSystemRole } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { deleteRole, saveRole } from "@/server/admin-actions";

export default async function RoleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const actor = await requireAdmin();
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: { include: { permission: true } }, _count: { select: { users: true } } },
  });
  if (!role) notFound();
  const canWrite = hasPermission(actor, "roles.write");
  const selected = role.permissions.map((row) => row.permission.key);
  return (
    <div className="grid gap-5">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <div>
        <p className="kicker">{role._count.users} people</p>
        <h1 className="mt-2">{role.name}</h1>
        {!canWrite ? (
          <p className="muted mt-2">You can read this role. Staff cannot edit roles or grant user deletion.</p>
        ) : null}
      </div>
      {canWrite ? (
        <ActionForm action={saveRole} submitLabel="Save role">
          <input type="hidden" name="id" value={role.id} />
          <RoleFields
            name={role.name}
            description={role.description}
            selected={selected}
            lockName={isSystemRole(role.name)}
          />
        </ActionForm>
      ) : (
        <ul className="card grid gap-1">
          {selected.map((key) => (
            <li key={key}>{key}</li>
          ))}
        </ul>
      )}
      {canWrite && !isSystemRole(role.name) ? (
        <DeleteForm action={deleteRole} id={role.id} label="Delete role" message="Delete this role?" />
      ) : null}
    </div>
  );
}
