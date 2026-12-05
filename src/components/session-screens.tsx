import Link from "next/link";
import { notFound } from "next/navigation";
import { canDeleteSession, canWriteSession } from "@/lib/access";
import { hasPermission, type Actor } from "@/lib/actor";
import { formatWhen, toDateTimeLocal } from "@/lib/format";
import { latestJobForSession, loadReadableSession } from "@/lib/load-session";
import { groupSpeakerBlocks } from "@/lib/minutes";
import { prisma } from "@/lib/prisma";
import { pageHref, pageNumber, type Query, one } from "@/lib/query";
import { minutesEnabled } from "@/lib/settings";
import { deleteSession, rebuildSession, saveSession } from "@/server/minutes-actions";
import { ActionForm } from "./action-form";
import { DeleteForm } from "./delete-form";
import { Flash } from "./flash";
import { MinuteSheet } from "./minute-sheet";
import { Pager } from "./pager";
import { PrintButton } from "./print-button";
import { TranscriptEditor } from "./transcript-editor";

const PAGE_SIZE = 20;

function base(area: "desk" | "admin") {
  return area === "admin" ? "/admin" : "/desk";
}

export async function SessionListScreen({
  actor,
  area,
  query,
}: {
  actor: Actor;
  area: "desk" | "admin";
  query: Query;
}) {
  const q = one(query, "q");
  const built = one(query, "built");
  const page = pageNumber(one(query, "page"));
  const where = {
    ...(hasPermission(actor, "admin.access") ? {} : { ownerId: actor.id }),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { rawText: { contains: q } },
            { owner: { name: { contains: q } } },
          ],
        }
      : {}),
    ...(built === "yes" ? { builtAt: { not: null } } : {}),
    ...(built === "no" ? { builtAt: null } : {}),
  };
  const [sessions, total] = await Promise.all([
    prisma.session.findMany({
      where,
      include: { owner: true, _count: { select: { lines: true } } },
      orderBy: { heldAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.session.count({ where }),
  ]);
  const root = `${base(area)}/sessions`;
  return (
    <div className="grid gap-5">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Sessions</p>
          <h1 className="mt-2 text-4xl">Labeled transcripts</h1>
          <p className="muted mt-2 max-w-2xl">
            Each session keeps the paste, the time it was held, and the minute lines written from it.
          </p>
        </div>
        {hasPermission(actor, "sessions.write") ? (
          <Link className="btn btn-primary" href={`${root}/new`}>
            New session
          </Link>
        ) : null}
      </div>
      <form className="filters" method="get">
        <label className="field" style={{ minWidth: "16rem" }}>
          <span className="sr-only">Search</span>
          <input name="q" defaultValue={q} placeholder="Search title or transcript" />
        </label>
        <select name="built" defaultValue={built} aria-label="Minutes status">
          <option value="">Any minutes</option>
          <option value="yes">Minutes written</option>
          <option value="no">Transcript only</option>
        </select>
        <button className="btn btn-lilac" type="submit">
          Filter
        </button>
      </form>
      {sessions.length === 0 ? (
        <p className="empty">No sessions match. Paste a transcript that starts each line with a name and a colon.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Held</th>
                <th>Owner</th>
                <th>Lines</th>
                <th>Minutes</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((session) => (
                <tr key={session.id}>
                  <td>
                    <Link href={`${root}/${session.id}`}>{session.title}</Link>
                  </td>
                  <td>{formatWhen(session.heldAt, actor.timezone)}</td>
                  <td>{session.owner.name}</td>
                  <td>{session._count.lines}</td>
                  <td>{session.builtAt ? formatWhen(session.builtAt, actor.timezone) : "Not written"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager
        page={page}
        hasNext={page * PAGE_SIZE < total}
        hrefFor={(next) => pageHref(root, next, { q, built })}
      />
    </div>
  );
}

export async function SessionCreateScreen({ actor, area }: { actor: Actor; area: "desk" | "admin" }) {
  const [terms, owners, paused] = await Promise.all([
    prisma.glossaryTerm.findMany({ orderBy: { source: "asc" } }),
    hasPermission(actor, "users.read")
      ? prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } })
      : Promise.resolve(null),
    minutesEnabled().then((on) => !on),
  ]);
  return (
    <div className="grid gap-5">
      <div>
        <p className="kicker">New session</p>
        <h1 className="mt-2 text-4xl">Paste the room</h1>
        <p className="muted mt-2 max-w-2xl">
          One speaker per line, written as Name: what they said. A glossary term is swapped on the second wording.
          Consecutive lines from the same person become one section, titled with their first sentence.
        </p>
      </div>
      <ActionForm action={saveSession} submitLabel="Save and write minutes">
        <input type="hidden" name="area" value={area} />
        {owners ? (
          <label className="field">
            <span>Owner</span>
            <select name="ownerId" defaultValue={actor.id}>
              {owners.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <TranscriptEditor terms={terms} paused={paused} />
      </ActionForm>
    </div>
  );
}

export async function SessionDetailScreen({
  actor,
  area,
  id,
  query,
}: {
  actor: Actor;
  area: "desk" | "admin";
  id: string;
  query: Query;
}) {
  const session = await loadReadableSession(id, actor);
  if (!session) notFound();
  const [job, paused] = await Promise.all([latestJobForSession(session.id), minutesEnabled().then((on) => !on)]);
  const root = `${base(area)}/sessions/${session.id}`;
  const speakers = new Set(session.lines.map((line) => line.speaker)).size;
  return (
    <div className="grid gap-5">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <div>
        <p className="kicker">Session</p>
        <h1 className="mt-2 text-4xl">{session.title}</h1>
        <p className="muted mt-2">
          Held {formatWhen(session.heldAt, actor.timezone)} · {session.owner.name} · {session.lines.length} lines ·{" "}
          {speakers} speakers
          {session.builtAt ? ` · written ${formatWhen(session.builtAt, actor.timezone)}` : " · minutes not written"}
        </p>
      </div>
      {paused ? (
        <p className="banner banner-ok">minutesEnabled is off. The transcript stays; MINUTES_BUILD will not run.</p>
      ) : null}
      {job?.status === "FAILED" ? (
        <p className="banner banner-error" role="alert">
          Last MINUTES_BUILD failed: {job.lastError}
        </p>
      ) : null}
      <div className="row-actions no-print">
        <Link className="btn btn-primary" href={`${root}/minutes`}>
          Open minutes
        </Link>
        {canWriteSession(actor, session.ownerId) ? (
          <Link className="btn btn-lilac" href={`${root}/edit`}>
            Edit transcript
          </Link>
        ) : null}
        {canWriteSession(actor, session.ownerId) ? (
          <form action={rebuildSession}>
            <input type="hidden" name="id" value={session.id} />
            <input type="hidden" name="area" value={area} />
            <button className="btn btn-ghost" type="submit">
              Rebuild minutes
            </button>
          </form>
        ) : null}
        <a className="btn btn-ghost" href={`${root}/export`}>
          CSV of lines
        </a>
        {canDeleteSession(actor, session.ownerId) ? (
          <DeleteForm
            action={deleteSession}
            id={session.id}
            hidden={{ area }}
            label="Delete session"
            message="Delete this session and its minute lines?"
          />
        ) : null}
      </div>
      <section>
        <h2 className="text-2xl">Transcript</h2>
        <pre className="transcript mt-3">{session.rawText}</pre>
      </section>
    </div>
  );
}

export async function SessionEditScreen({
  actor,
  area,
  id,
}: {
  actor: Actor;
  area: "desk" | "admin";
  id: string;
}) {
  const session = await loadReadableSession(id, actor);
  if (!session || !canWriteSession(actor, session.ownerId)) notFound();
  const [terms, owners, paused] = await Promise.all([
    prisma.glossaryTerm.findMany({ orderBy: { source: "asc" } }),
    hasPermission(actor, "users.read")
      ? prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } })
      : Promise.resolve(null),
    minutesEnabled().then((on) => !on),
  ]);
  return (
    <div className="grid gap-5">
      <div>
        <p className="kicker">Edit</p>
        <h1 className="mt-2 text-4xl">{session.title}</h1>
      </div>
      <ActionForm action={saveSession} submitLabel="Save and write minutes">
        <input type="hidden" name="id" value={session.id} />
        <input type="hidden" name="area" value={area} />
        {owners ? (
          <label className="field">
            <span>Owner</span>
            <select name="ownerId" defaultValue={session.ownerId}>
              {owners.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <TranscriptEditor
          key={session.id}
          terms={terms}
          defaultTitle={session.title}
          defaultHeldAt={toDateTimeLocal(session.heldAt)}
          defaultRaw={session.rawText}
          paused={paused}
        />
      </ActionForm>
    </div>
  );
}

export async function SessionMinutesScreen({
  actor,
  area,
  id,
}: {
  actor: Actor;
  area: "desk" | "admin";
  id: string;
}) {
  const session = await loadReadableSession(id, actor);
  if (!session) notFound();
  const blocks = groupSpeakerBlocks(session.lines);
  const root = `${base(area)}/sessions/${session.id}`;
  return (
    <div className="grid gap-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Folio</p>
          <h1 className="mt-2 text-4xl">Speaker sections</h1>
          <p className="muted mt-2 max-w-2xl">
            Each block is a run of lines from one person. The italic header is the first sentence of that block.
            The lilac line swaps glossary terms and does not translate the rest.
          </p>
        </div>
        <div className="row-actions">
          <Link className="btn btn-ghost" href={root}>
            Transcript
          </Link>
          <a className="btn btn-lilac" href={`${root}/export`}>
            CSV of lines
          </a>
          <PrintButton />
        </div>
      </div>
      <MinuteSheet title={session.title} heldLabel={formatWhen(session.heldAt, actor.timezone)} blocks={blocks} />
      <section className="no-print">
        <h2 className="text-2xl">Line ledger</h2>
        <div className="table-wrap mt-3">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Speaker</th>
                <th>Original</th>
                <th>Second wording</th>
              </tr>
            </thead>
            <tbody>
              {session.lines.map((line) => (
                <tr key={line.id}>
                  <td>{line.position + 1}</td>
                  <td>{line.speaker}</td>
                  <td>{line.original}</td>
                  <td>{line.swapped}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
