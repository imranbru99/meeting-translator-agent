import { notFound } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { BlogFields } from "@/components/blog-fields";
import { DeleteForm } from "@/components/delete-form";
import { Flash } from "@/components/flash";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { errorRedirect } from "@/lib/http";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { deletePost, savePost } from "@/server/site-actions";

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Query>;
}) {
  const actor = await requireAdmin();
  if (!hasPermission(actor, "blog.write")) errorRedirect("/admin/blog", "You cannot edit the journal.");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <div className="grid gap-5">
      <Flash error={one(query, "error")} notice={one(query, "notice")} />
      <h1>{post.title}</h1>
      <ActionForm action={savePost} submitLabel="Save post">
        <input type="hidden" name="id" value={post.id} />
        <BlogFields
          title={post.title}
          excerpt={post.excerpt}
          content={post.content}
          slug={post.slug}
          published={post.published}
        />
      </ActionForm>
      <DeleteForm action={deletePost} id={post.id} label="Delete post" message="Delete this post?" />
    </div>
  );
}
