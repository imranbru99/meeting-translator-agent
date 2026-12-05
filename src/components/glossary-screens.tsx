import Link from "next/link";
import { notFound } from "next/navigation";
import { hasPermission, type Actor } from "@/lib/actor";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { deleteGlossaryTerm, saveGlossaryTerm } from "@/server/minutes-actions";
import { ActionForm } from "./action-form";
import { DeleteForm } from "./delete-form";
import { Flash } from "./flash";

function root(area: "desk" | "admin") {
  return area === "admin" ? "/admin/glossary" : "/desk/glossary";
}

export async function GlossaryListScreen({
  actor,
  area,
  query,
}: {
  actor: Actor;
  area: "desk" | "admin";
  query: Query;
}) {
  const q = one(query, "q").toLowerCase();
  const terms = await prisma.glossaryTerm.findMany({
    where: q
      ? { OR: [{ source: { contains: q } }, { target: { contains: q } }, { note: { contains: q } }] }
      : undefined,
    orderBy: { source: "asc" },
    include: { owner: true },
  });
  const canWrite = hasPermission(actor, "glossary.write");
  return (
    <div className="grid gap-5">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Glossary</p>
          <h1 className="mt-2 text-4xl">Terms that swap</h1>
          <p className="muted mt-2 max-w-2xl">
            A source word or phrase is replaced on the second wording of each line. The rest of the sentence stays
            in the original language. This is not a translator.
          </p>
        </div>
        {canWrite ? (
          <Link className="btn btn-primary" href={`${root(area)}/new`}>
            New term
          </Link>
        ) : null}
      </div>
      <form className="filters" method="get">
        <label className="field" style={{ minWidth: "16rem" }}>
          <span className="sr-only">Search terms</span>
          <input name="q" defaultValue={q} placeholder="Search source or target" />
        </label>
        <button className="btn btn-lilac" type="submit">
          Filter
        </button>
      </form>
      {terms.length === 0 ? (
        <p className="empty">No terms match. Add the house word and the wording that should replace it.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Source</th>
                <th>Second wording</th>
                <th>Note</th>
                <th>Added by</th>
              </tr>
            </thead>
            <tbody>
              {terms.map((term) => (
                <tr key={term.id}>
                  <td>
                    <Link href={`${root(area)}/${term.id}`}>{term.source}</Link>
                  </td>
                  <td>{term.target}</td>
                  <td>{term.note}</td>
                  <td>{term.owner?.name ?? "Shared"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export async function GlossaryEditScreen({
  actor,
  area,
  id,
}: {
  actor: Actor;
  area: "desk" | "admin";
  id?: string;
}) {
  const term = id ? await prisma.glossaryTerm.findUnique({ where: { id } }) : null;
  if (id && !term) notFound();
  const canWrite = hasPermission(actor, "glossary.write");
  if (!id && !canWrite) {
    return (
      <div className="grid gap-4">
        <h1 className="text-4xl">Glossary is shared</h1>
        <p className="muted max-w-2xl">
          Member accounts can read the terms. A staff editor adds the source and the second wording.
        </p>
        <Link className="btn btn-ghost" href={root(area)}>
          Back to glossary
        </Link>
      </div>
    );
  }
  return (
    <div className="grid gap-5">
      <div>
        <p className="kicker">{term ? "Term" : "New term"}</p>
        <h1 className="mt-2 text-4xl">{term ? term.source : "Add a swap"}</h1>
        <p className="muted mt-2 max-w-2xl">
          Longer phrases are applied before shorter ones, so “east path” can replace as a phrase while “path” still
          matches on its own.
        </p>
      </div>
      {canWrite ? (
        <ActionForm action={saveGlossaryTerm} submitLabel={term ? "Save term" : "Add term"}>
          {term ? <input type="hidden" name="id" value={term.id} /> : null}
          <input type="hidden" name="area" value={area} />
          <label className="field">
            <span>Source</span>
            <input name="source" defaultValue={term?.source ?? ""} required minLength={2} maxLength={80} />
          </label>
          <label className="field">
            <span>Second wording</span>
            <input name="target" defaultValue={term?.target ?? ""} required maxLength={120} />
          </label>
          <label className="field">
            <span>Note</span>
            <input name="note" defaultValue={term?.note ?? ""} maxLength={240} />
          </label>
        </ActionForm>
      ) : term ? (
        <div className="card grid gap-2">
          <p>
            <span className="kicker">Source</span>
            <br />
            {term.source}
          </p>
          <p>
            <span className="kicker">Second wording</span>
            <br />
            {term.target}
          </p>
          {term.note ? <p>{term.note}</p> : null}
        </div>
      ) : null}
      {term && canWrite ? (
        <DeleteForm
          action={deleteGlossaryTerm}
          id={term.id}
          hidden={{ area }}
          label="Delete term"
          message="Delete this glossary term and rebuild minutes?"
        />
      ) : null}
    </div>
  );
}
