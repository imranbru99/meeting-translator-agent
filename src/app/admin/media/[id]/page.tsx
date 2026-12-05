import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { DeleteForm } from "@/components/delete-form";
import { Flash } from "@/components/flash";
import { MediaFields } from "@/components/media-fields";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { errorRedirect } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { deleteMedia, saveMedia } from "@/server/site-actions";

export default async function MediaDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const actor = await requireAdmin();
  if (!hasPermission(actor, "media.write")) errorRedirect("/admin/media", "You cannot edit media records.");
  const { id } = await params;
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) notFound();
  const query = await searchParams;
  return (
    <div className="grid gap-5">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <h1>{asset.filename}</h1>
      <ActionForm action={saveMedia} submitLabel="Save record">
        <input type="hidden" name="id" value={asset.id} />
        <MediaFields filename={asset.filename} mimeType={asset.mimeType} url={asset.url} alt={asset.alt} />
      </ActionForm>
      <DeleteForm action={deleteMedia} id={asset.id} label="Delete record" message="Delete this media record?" />
    </div>
  );
}
