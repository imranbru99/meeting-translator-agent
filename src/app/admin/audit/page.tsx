import { Pager } from "@/components/pager";
import { Flash } from "@/components/flash";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, pageHref, pageNumber, type Query } from "@/lib/query";
import { deleteAudit } from "@/server/admin-actions";

const PAGE_SIZE = 40;

export default async function AuditPage({ searchParams }: { searchParams: Promise<Query> }) {
  const actor = await requireAdmin();
  const query = await searchParams;
  const q = one(query, "q");
  const page = pageNumber(one(query, "page"));
  const where = q
    ? { OR: [{ action: { contains: q } }, { entity: { contains: q } }, { meta: { contains: q } }] }
    : {};
  const [rows, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      include: { user: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.auditLog.count({ where }),
  ]);
  const canDelete = hasPermission(actor, "audit.write");
  return (
    <div className="grid gap-5">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <div>
        <p className="kicker">Audit</p>
        <h1 className="mt-2">What changed</h1>
      </div>
      <form className="filters" method="get">
        <input name="q" defaultValue={q} placeholder="Action, entity, or note" />
        <button className="btn btn-lilac" type="submit">
          Filter
        </button>
      </form>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>When</th>
              <th>Who</th>
              <th>Action</th>
              <th>Entity</th>
              <th>Note</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{formatWhen(row.createdAt, actor.timezone)}</td>
                <td>{row.user?.name ?? "System"}</td>
                <td>{row.action}</td>
                <td>
                  {row.entity}
                  {row.entityId ? <div className="muted text-sm">{row.entityId}</div> : null}
                </td>
                <td>{row.meta}</td>
                <td>
                  {canDelete ? (
                    <form action={deleteAudit}>
                      <input type="hidden" name="id" value={row.id} />
                      <button className="btn btn-danger" type="submit">
                        Remove
                      </button>
                    </form>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} hasNext={page * PAGE_SIZE < total} hrefFor={(next) => pageHref("/admin/audit", next, { q })} />
    </div>
  );
}
