import Link from "next/link";
import { TrackChart } from "@/components/charts";
import { requireAdmin } from "@/lib/actor";
import { monthBuckets } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { minutesEnabled } from "@/lib/settings";

export default async function AdminHome() {
  const actor = await requireAdmin();
  const [sessions, lines, terms, users, pending, unreadMail, speakerRows, held, jobRows, on] = await Promise.all([
    prisma.session.count(),
    prisma.minuteLine.count(),
    prisma.glossaryTerm.count(),
    prisma.user.count(),
    prisma.job.count({ where: { status: "PENDING" } }),
    prisma.contactMessage.count({ where: { status: "NEW" } }),
    prisma.minuteLine.groupBy({ by: ["speaker"], _count: { _all: true } }),
    prisma.session.findMany({ select: { heldAt: true } }),
    prisma.job.groupBy({ by: ["status"], _count: { _all: true } }),
    minutesEnabled(),
  ]);
  const months = monthBuckets(6);
  for (const session of held) {
    const key = `${session.heldAt.getFullYear()}-${session.heldAt.getMonth()}`;
    const bucket = months.find((item) => item.key === key);
    if (bucket) bucket.value += 1;
  }
  const speakers = speakerRows
    .map((row) => ({ label: row.speaker, value: row._count._all }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
  const jobs = jobRows
    .map((row) => ({ label: row.status, value: row._count._all }))
    .sort((a, b) => a.label.localeCompare(b.label));
  const stats = [
    ["/admin/sessions", "Sessions", sessions],
    ["/admin/lines", "Lines", lines],
    ["/admin/glossary", "Glossary terms", terms],
    ["/admin/users", "People", users],
    ["/admin/jobs", "Jobs waiting", pending],
    ["/admin/contacts", "New messages", unreadMail],
  ] as const;
  return (
    <div className="grid gap-8">
      <div>
        <p className="kicker">Overview</p>
        <h1 className="mt-2">The ledger, {actor.name.split(" ")[0]}.</h1>
        <p className="muted mt-2">
          minutesEnabled is {on ? "on" : "off"}. Charts count sessions by the month they were held, and lines by
          speaker.
        </p>
      </div>
      <div className="stat-grid">
        {stats.map(([href, label, value]) => (
          <Link key={href} href={href} className="stat">
            <b>{value}</b>
            <span>{label}</span>
          </Link>
        ))}
      </div>
      <div className="split-2">
        <TrackChart
          title="Sessions by month"
          description="Counted from the held date, including months with none."
          points={months.map(({ label, value }) => ({ label, value }))}
        />
        <TrackChart
          title="Lines by speaker"
          description="The six speakers with the most stored lines."
          points={speakers}
        />
      </div>
      <TrackChart title="Jobs by status" description="MINUTES_BUILD and any other queued work." points={jobs} />
    </div>
  );
}
