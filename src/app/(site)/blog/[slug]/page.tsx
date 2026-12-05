import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Prose } from "@/components/prose";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  return { title: post?.title ?? "Journal" };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({
    where: { slug, published: true },
    include: { author: true },
  });
  if (!post) notFound();
  return (
    <article className="wrap py-12">
      <p className="kicker">{post.publishedAt ? formatDay(post.publishedAt) : "Journal"}</p>
      <h1 className="mt-3">{post.title}</h1>
      <p className="muted mt-3">{post.author?.name ?? "Linelight"}</p>
      <Prose text={post.content} />
      <p className="mt-8">
        <Link href="/blog">All notes</Link>
      </p>
    </article>
  );
}
