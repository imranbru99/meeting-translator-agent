import { hasPermission, requireAdmin } from "@/lib/actor";

export default async function ExportPage() {
  const actor = await requireAdmin();
  const allowed = hasPermission(actor, "export.lines");
  return (
    <div className="grid gap-5">
      <div>
        <p className="kicker">Export</p>
        <h1 className="mt-2">CSV of minute lines</h1>
        <p className="muted mt-2 max-w-2xl">
          The file includes the session title, when it was held, the line position, the speaker, the section
          header, the original sentence, and the glossary-swapped wording.
        </p>
      </div>
      <div className="card">
        <h2 className="text-2xl">Columns</h2>
        <ul className="mt-3">
          <li>sessionTitle</li>
          <li>heldAt</li>
          <li>position</li>
          <li>speaker</li>
          <li>sectionHeader</li>
          <li>original</li>
          <li>swapped</li>
        </ul>
        {allowed ? (
          <p className="mt-4">
            <a className="btn btn-primary" href="/admin/export/lines">
              Download linelight-lines.csv
            </a>
          </p>
        ) : (
          <p className="mt-4">Your role does not include export.lines.</p>
        )}
      </div>
    </div>
  );
}