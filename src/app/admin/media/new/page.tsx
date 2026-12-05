import { ActionForm } from "@/components/action-form";
import { MediaFields } from "@/components/media-fields";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { errorRedirect } from "@/lib/http";
import { saveMedia } from "@/server/site-actions";

export default async function NewMediaPage() {
  const actor = await requireAdmin();
  if (!hasPermission(actor, "media.write")) errorRedirect("/admin/media", "You cannot edit media records.");
  return (
    <div className="grid gap-5">
      <h1>New media record</h1>
      <ActionForm action={saveMedia} submitLabel="Save record">
        <MediaFields />
      </ActionForm>
    </div>
  );
}
