import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true },
  });
  const paths = [
    "",
    "/features",
    "/method",
    "/sample",
    "/glossary",
    "/pricing",
    "/about",
    "/blog",
    "/contact",
    "/faq",
    "/security",
    "/privacy",
    "/terms",
  ];
  return [
    ...paths.map((path) => ({
      url: `${siteUrl()}${path || "/"}`,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.6,
    })),
    ...posts.map((post) => ({
      url: `${siteUrl()}/blog/${post.slug}`,
      lastModified: post.updatedAt,
    })),
  ];
}
