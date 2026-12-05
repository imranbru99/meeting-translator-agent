import { ConfirmSubmit } from "@/components/confirm-submit";
import { Flash } from "@/components/flash";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { deleteJob, retryJob, runJobs } from "@/server/admin-actions";

export default async function JobsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const actor = await requireAdmin();
  const query = await searchParams;
  const jobs = await prisma.job.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { user: true },
  });
  const canRun = hasPermission(actor, "jobs.run");
  return (
    <div className="grid gap-5">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Jobs</p>
          <h1 className="mt-2">MINUTES_BUILD</h1>
          <p className="muted mt-2 max-w-2xl">
            Each job carries a session id. The worker parses speaker lines, applies the glossary, and replaces the
            minute lines. If minutesEnabled is off, the job fails and the transcript is left as it was.
          </p>
        </div>
        {canRun ? (
          <form action={runJobs}>
            <button className="btn btn-primary" type="submit">
              Run waiting jobs
            </button>
          </form>
        ) : null}
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Status</th>
              <th>Attempts</th>
              <th>When</th>
              <th>Error</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td>
                  {job.type}
                  <div className="muted text-sm">{job.payload}</div>
                </td>
                <td>{job.status}</td>
                <td>{job.attempts}</td>
                <td>{formatWhen(job.createdAt, actor.timezone)}</td>
                <td>{job.lastError}</td>
                <td>
                  {canRun ? (
                    <div className="row-actions">
                      <form action={retryJob}>
                        <input type="hidden" name="id" value={job.id} />
                        <ConfirmSubmit tone="lilac" label="Run again" message="Run this job again?" />
                      </form>
                      {job.status === "DONE" || job.status === "FAILED" ? (
                        <form action={deleteJob}>
                          <input type="hidden" name="id" value={job.id} />
                          <ConfirmSubmit label="Remove" message="Remove this job from the ledger?" />
                        </form>
                      ) : null}
                    </div>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
