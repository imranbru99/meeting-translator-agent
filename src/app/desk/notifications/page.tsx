import { Flash } from "@/components/flash";
import { requireDesk } from "@/lib/actor";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { markAllNotificationsRead, markNotificationRead } from "@/server/account-actions";

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const actor = await requireDesk();
  const query = await searchParams;
  const notes = await prisma.notification.findMany({
    where: { userId: actor.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return (
    <div className="grid gap-5">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Notices</p>
          <h1 className="mt-2">When minutes are ready</h1>
        </div>
        <form action={markAllNotificationsRead}>
          <button className="btn btn-lilac" type="submit">
            Mark all read
          </button>
        </form>
      </div>
      {notes.length === 0 ? (
        <p className="empty">No notices yet. A finished MINUTES_BUILD writes one for the session owner.</p>
      ) : (
        <div className="grid gap-3">
          {notes.map((note) => (
            <article key={note.id} className="card">
              <p className="kicker">{note.read ? "Read" : "New"}</p>
              <h2 className="mt-2 text-2xl">{note.title}</h2>
              <p className="mt-2">{note.body}</p>
              <p className="muted mt-2 text-sm">{formatWhen(note.createdAt, actor.timezone)}</p>
              {note.read ? null : (
                <form className="mt-3" action={markNotificationRead}>
                  <input type="hidden" name="id" value={note.id} />
                  <button className="btn btn-ghost" type="submit">
                    Mark read
                  </button>
                </form>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
