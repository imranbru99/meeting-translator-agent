import Link from "next/link";
import { requireAdmin } from "@/lib/actor";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";

export default async function ContactsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const actor = await requireAdmin();
  const query = await searchParams;
  const status = one(query, "status");
  const messages = await prisma.contactMessage.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="grid gap-5">
      <div>
        <p className="kicker">Messages</p>
        <h1 className="mt-2">Contact inbox</h1>
      </div>
      <form className="filters" method="get">
        <select name="status" defaultValue={status} aria-label="Status">
          <option value="">Any status</option>
          <option value="NEW">NEW</option>
          <option value="READ">READ</option>
          <option value="ARCHIVED">ARCHIVED</option>
        </select>
        <button className="btn btn-lilac" type="submit">
          Filter
        </button>
      </form>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Subject</th>
              <th>From</th>
              <th>Status</th>
              <th>Received</th>
            </tr>
          </thead>
          <tbody>
            {messages.map((message) => (
              <tr key={message.id}>
                <td>
                  <Link href={`/admin/contacts/${message.id}`}>{message.subject}</Link>
                </td>
                <td>
                  {message.name}
                  <div className="muted text-sm">{message.email}</div>
                </td>
                <td>{message.status}</td>
                <td>{formatWhen(message.createdAt, actor.timezone)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
