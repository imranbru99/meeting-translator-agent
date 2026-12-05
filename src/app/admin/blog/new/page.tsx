import { ActionForm } from "@/components/action-form";
import { BlogFields } from "@/components/blog-fields";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { errorRedirect } from "@/lib/http";
import { savePost } from "@/server/site-actions";

export default async function NewPostPage() {
  const actor = await requireAdmin();
  if (!hasPermission(actor, "blog.write")) errorRedirect("/admin/blog", "You cannot edit the journal.");
  return (
    <div className="grid gap-5">
      <h1>New journal post</h1>
      <p className="muted">Separate paragraphs with a blank line. Start a line with ## for a heading, or - for a list.</p>
      <ActionForm action={savePost} submitLabel="Save post">
        <BlogFields />
      </ActionForm>
    </div>
  );
}
