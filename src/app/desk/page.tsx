import Link from "next/link";
import { MinuteSheet } from "@/components/minute-sheet";
import { hasPermission, requireDesk } from "@/lib/actor";
import { formatWhen } from "@/lib/format";
import { groupSpeakerBlocks } from "@/lib/minutes";
import { prisma } from "@/lib/prisma";
import { minutesEnabled } from "@/lib/settings";

export default async function DeskHome() {
  const actor = await requireDesk();
  const wide = hasPermission(actor, "admin.access");
  const mine = wide ? {} : { ownerId: actor.id };
  const [sessions, lineCount, notices, paused, latest] = await Promise.all([
    prisma.session.count({ where: mine }),
    prisma.minuteLine.count({ where: { session: wide ? {} : { ownerId: actor.id } } }),
    prisma.notification.count({ where: { userId: actor.id, read: false } }),
    minutesEnabled().then((on) => !on),
    prisma.session.findFirst({
      where: mine,
      orderBy: { heldAt: "desc" },
      include: { lines: { orderBy: { position: "asc" }, take: 6 } },
    }),
  ]);
  const blocks = latest ? groupSpeakerBlocks(latest.lines).slice(0, 1) : [];
  return (
    <div className="grid gap-8">
      <div>
        <p className="kicker">Desk</p>
        <h1 className="mt-2">{actor.name.split(" ")[0]}, your folio is open.</h1>
        <p className="muted mt-2 max-w-2xl">
          Paste a labeled transcript. The glossary writes the second line, and each speaker block is titled with
          the first sentence.
        </p>
      </div>
      {paused ? (
        <p className="banner banner-ok">
          minutesEnabled is off. You can still store a transcript. Lines are written again when an admin turns the
          flag on.
        </p>
      ) : null}
      <div className="stat-grid">
        <div className="stat">
          <b>{sessions}</b>
          <span>{wide ? "Sessions on the desk" : "Your sessions"}</span>
        </div>
        <div className="stat">
          <b>{lineCount}</b>
          <span>Minute lines</span>
        </div>
        <div className="stat">
          <b>{notices}</b>
          <span>Unread notices</span>
        </div>
      </div>
      <div className="cluster">
        <Link className="btn btn-primary" href="/desk/sessions/new">
          Paste a transcript
        </Link>
        <Link className="btn btn-lilac" href="/desk/glossary">
          Read the glossary
        </Link>
      </div>
      {latest ? (
        <section className="grid gap-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="text-2xl">Latest block</h2>
            <Link href={`/desk/sessions/${latest.id}/minutes`}>Open the folio</Link>
          </div>
          <MinuteSheet
            title={latest.title}
            heldLabel={formatWhen(latest.heldAt, actor.timezone)}
            blocks={blocks}
          />
        </section>
      ) : (
        <p className="empty">You have no sessions yet. The first paste becomes the first folio.</p>
      )}
    </div>
  );
}
