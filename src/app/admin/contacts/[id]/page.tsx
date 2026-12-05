import { notFound } from "next/navigation";
import { DeleteForm } from "@/components/delete-form";
import { Flash } from "@/components/flash";
import { requireAdmin } from "@/lib/actor";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { CONTACT_STATUSES } from "@/lib/site";
import { deleteContact, updateContactStatus } from "@/server/site-actions";

export default async function ContactDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const actor = await requireAdmin();
  const { id } = await params;
  const query = await searchParams;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();
  return (
    <div className="grid gap-5">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <div>
        <p className="kicker">{message.status}</p>
        <h1 className="mt-2">{message.subject}</h1>
        <p className="muted mt-2">
          {message.name} · {message.email} · {formatWhen(message.createdAt, actor.timezone)}
        </p>
      </div>
      <p className="card whitespace-pre-wrap">{message.message}</p>
      <form className="filters" action={updateContactStatus}>
        <input type="hidden" name="id" value={message.id} />
        <select name="status" defaultValue={message.status} aria-label="Status">
          {CONTACT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <button className="btn btn-primary" type="submit">
          Save status
        </button>
      </form>
      <DeleteForm action={deleteContact} id={message.id} label="Delete message" message="Delete this message?" />
    </div>
  );
}
