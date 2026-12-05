import Link from "next/link";
import { Flash } from "@/components/flash";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";

export default async function RolesPage({ searchParams }: { searchParams: Promise<Query> }) {
  const actor = await requireAdmin();
  const query = await searchParams;
  const roles = await prisma.role.findMany({
    include: { _count: { select: { users: true, permissions: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <div className="grid gap-5">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Roles</p>
          <h1 className="mt-2">Who may change what</h1>
          <p className="muted mt-2">Staff can read this list. Editing roles is an admin permission.</p>
        </div>
        {hasPermission(actor, "roles.write") ? (
          <Link className="btn btn-primary" href="/admin/roles/new">
            New role
          </Link>
        ) : null}
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Role</th>
              <th>People</th>
              <th>Permissions</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role.id}>
                <td>
                  <Link href={`/admin/roles/${role.id}`}>{role.name}</Link>
                </td>
                <td>{role._count.users}</td>
                <td>{role._count.permissions}</td>
                <td>{role.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
