import { ActionForm } from "@/components/action-form";
import { DeleteForm } from "@/components/delete-form";
import { Flash } from "@/components/flash";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { deleteNotification, sendNotification } from "@/server/admin-actions";

export default async function AdminNotificationsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const actor = await requireAdmin();
  const query = await searchParams;
  const [notes, users] = await Promise.all([
    prisma.notification.findMany({
      orderBy: { createdAt: "desc" },
      take: 40,
      include: { user: true },
    }),
    prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }),
  ]);
  const canWrite = hasPermission(actor, "notifications.write");
  return (
    <div className="grid gap-6">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <div>
        <p className="kicker">Notices</p>
        <h1 className="mt-2">Messages on the desk</h1>
      </div>
      {canWrite ? (
        <section className="card">
          <h2 className="text-2xl">Send a notice</h2>
          <div className="mt-3">
            <ActionForm action={sendNotification} submitLabel="Send">
              <label className="field">
                <span>Person</span>
                <select name="userId" defaultValue={users[0]?.id}>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name} · {user.email}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Title</span>
                <input name="title" required maxLength={120} />
              </label>
              <label className="field">
                <span>Message</span>
                <textarea name="body" required style={{ minHeight: "6rem" }} />
              </label>
            </ActionForm>
          </div>
        </section>
      ) : null}
      <div className="grid gap-3">
        {notes.map((note) => (
          <article key={note.id} className="card">
            <p className="kicker">
              {note.read ? "Read" : "Unread"} · {note.user.name}
            </p>
            <h2 className="mt-2 text-2xl">{note.title}</h2>
            <p className="mt-2">{note.body}</p>
            <p className="muted mt-2 text-sm">{formatWhen(note.createdAt, actor.timezone)}</p>
            {canWrite ? (
              <div className="mt-3">
                <DeleteForm action={deleteNotification} id={note.id} label="Remove notice" message="Remove this notice?" />
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}
