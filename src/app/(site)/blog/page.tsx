import type { Metadata } from "next";
import Link from "next/link";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    include: { author: true },
  });
  return (
    <div className="wrap grid gap-6 py-12">
      <div>
        <p className="kicker">Journal</p>
        <h1 className="mt-3">Notes on reading a room</h1>
      </div>
      {posts.length === 0 ? (
        <p className="empty">No posts are published yet.</p>
      ) : (
        posts.map((post) => (
          <article key={post.id} className="card">
            <p className="kicker">{post.publishedAt ? formatDay(post.publishedAt) : "Draft"}</p>
            <h2 className="mt-2 text-3xl">
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p className="mt-2">{post.excerpt}</p>
            <p className="muted mt-2 text-sm">{post.author?.name ?? "Linelight"}</p>
          </article>
        ))
      )}
    </div>
  );
}
