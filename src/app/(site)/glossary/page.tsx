import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Glossary" };

export default async function GlossaryPage() {
  const terms = await prisma.glossaryTerm.findMany({ orderBy: { source: "asc" } });
  return (
    <div className="wrap grid gap-6 py-12">
      <div>
        <p className="kicker">Glossary</p>
        <h1 className="mt-3">The house list</h1>
        <p className="muted mt-3 max-w-2xl">
          These source terms are the only words that change on the second wording. A signed-in editor can add to
          the list; everyone on the desk reads the same one.
        </p>
      </div>
      {terms.length === 0 ? (
        <p className="empty">The glossary is empty until the desk is seeded.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Source</th>
                <th>Second wording</th>
                <th>Why it is here</th>
              </tr>
            </thead>
            <tbody>
              {terms.map((term) => (
                <tr key={term.id}>
                  <td>{term.source}</td>
                  <td>{term.target}</td>
                  <td>{term.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p>
        <Link href="/method">How a longer phrase wins</Link>
      </p>
    </div>
  );
}
