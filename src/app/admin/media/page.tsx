import Link from "next/link";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { prisma } from "@/lib/prisma";

export default async function MediaPage() {
  const actor = await requireAdmin();
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, include: { user: true } });
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Media</p>
          <h1 className="mt-2">Files the site can name</h1>
          <p className="muted mt-2">Records point at a path or an address. The mark itself lives at /mark.svg.</p>
        </div>
        {hasPermission(actor, "media.write") ? (
          <Link className="btn btn-primary" href="/admin/media/new">
            New record
          </Link>
        ) : null}
      </div>
      <div className="grid gap-3">
        {assets.map((asset) => (
          <article key={asset.id} className="card">
            <h2 className="text-2xl">
              <Link href={`/admin/media/${asset.id}`}>{asset.filename}</Link>
            </h2>
            <p className="muted mt-1">
              {asset.mimeType} · {asset.url}
            </p>
            <p className="mt-2">{asset.alt}</p>
            <p className="muted mt-2 text-sm">{asset.user?.name ?? "Unassigned"}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
