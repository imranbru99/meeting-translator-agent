import Link from "next/link";
import { Pager } from "@/components/pager";
import { requireAdmin } from "@/lib/actor";
import { linesWithHeaders } from "@/lib/minutes";
import { prisma } from "@/lib/prisma";
import { one, pageHref, pageNumber, type Query } from "@/lib/query";

const PAGE_SIZE = 40;

export default async function LinesPage({ searchParams }: { searchParams: Promise<Query> }) {
  await requireAdmin();
  const query = await searchParams;
  const q = one(query, "q");
  const page = pageNumber(one(query, "page"));
  const where = q
    ? {
        OR: [{ speaker: { contains: q } }, { original: { contains: q } }, { swapped: { contains: q } }],
      }
    : {};
  const [rows, total] = await Promise.all([
    prisma.minuteLine.findMany({
      where,
      include: { session: { select: { id: true, title: true, lines: { orderBy: { position: "asc" } } } } },
      orderBy: [{ sessionId: "asc" }, { position: "asc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.minuteLine.count({ where }),
  ]);
  const headers = new Map<string, string>();
  const seen = new Set<string>();
  for (const row of rows) {
    if (seen.has(row.sessionId)) continue;
    seen.add(row.sessionId);
    for (const line of linesWithHeaders(row.session.lines)) {
      headers.set(`${row.sessionId}:${line.position}`, line.header);
    }
  }
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Lines</p>
          <h1 className="mt-2">Every stored minute line</h1>
          <p className="muted mt-2">{total} lines. The section header is computed from the speaker block.</p>
        </div>
        <a className="btn btn-primary" href="/admin/export/lines">
          Download CSV
        </a>
      </div>
      <form className="filters" method="get">
        <input name="q" defaultValue={q} placeholder="Speaker, original, or swapped text" />
        <button className="btn btn-lilac" type="submit">
          Filter
        </button>
      </form>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Session</th>
              <th>#</th>
              <th>Speaker</th>
              <th>Header</th>
              <th>Second wording</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <Link href={`/admin/sessions/${row.session.id}`}>{row.session.title}</Link>
                </td>
                <td>{row.position + 1}</td>
                <td>{row.speaker}</td>
                <td>{headers.get(`${row.sessionId}:${row.position}`) ?? ""}</td>
                <td>{row.swapped}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 ? <p className="empty">No lines match.</p> : null}
      <Pager page={page} hasNext={page * PAGE_SIZE < total} hrefFor={(next) => pageHref("/admin/lines", next, { q })} />
    </div>
  );
}
