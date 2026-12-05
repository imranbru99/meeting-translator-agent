import Link from "next/link";
import { Flash } from "@/components/flash";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";

export default async function UsersPage({ searchParams }: { searchParams: Promise<Query> }) {
  const actor = await requireAdmin();
  const query = await searchParams;
  const q = one(query, "q");
  const users = await prisma.user.findMany({
    where: q
      ? { OR: [{ name: { contains: q } }, { email: { contains: q } }, { role: { name: { contains: q } } }] }
      : undefined,
    include: { role: true, _count: { select: { sessions: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <div className="grid gap-5">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">People</p>
          <h1 className="mt-2">Accounts</h1>
          <p className="muted mt-2">Staff can edit accounts. Only an admin can delete one.</p>
        </div>
        {hasPermission(actor, "users.write") ? (
          <Link className="btn btn-primary" href="/admin/users/new">
            New account
          </Link>
        ) : null}
      </div>
      <form className="filters" method="get">
        <input name="q" defaultValue={q} placeholder="Name, email, or role" />
        <button className="btn btn-lilac" type="submit">
          Filter
        </button>
      </form>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Sessions</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <Link href={`/admin/users/${user.id}`}>{user.name}</Link>
                </td>
                <td>{user.email}</td>
                <td>{user.role.name}</td>
                <td>{user._count.sessions}</td>
                <td>{formatDay(user.createdAt, actor.timezone)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
