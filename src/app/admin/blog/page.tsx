import Link from "next/link";
import { hasPermission, requireAdmin } from "@/lib/actor";
import { prisma } from "@/lib/prisma";

export default async function AdminBlogPage() {
  const actor = await requireAdmin();
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" }, include: { author: true } });
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">Journal</p>
          <h1 className="mt-2">Posts</h1>
          <p className="muted mt-2">Drafts stay off the public journal until they are published.</p>
        </div>
        {hasPermission(actor, "blog.write") ? (
          <Link className="btn btn-primary" href="/admin/blog/new">
            New post
          </Link>
        ) : null}
      </div>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Slug</th>
              <th>State</th>
              <th>Author</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td>
                  <Link href={`/admin/blog/${post.id}`}>{post.title}</Link>
                </td>
                <td>{post.slug}</td>
                <td>{post.published ? "Published" : "Draft"}</td>
                <td>{post.author?.name ?? "Unknown"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
